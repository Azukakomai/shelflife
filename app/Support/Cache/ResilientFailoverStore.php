<?php

namespace App\Support\Cache;

use Illuminate\Cache\Events\CacheFailedOver;
use Illuminate\Cache\FailoverStore;
use Illuminate\Contracts\Cache\Lock as LockContract;
use RuntimeException;
use Throwable;

class ResilientFailoverStore extends FailoverStore
{
    /**
     * How long, in seconds, a failed store is skipped before it is tried again.
     */
    private const RETRY_AFTER_SECONDS = 5;

    /**
     * Timestamps after which each failed store may be retried.
     *
     * @var array<string, float>
     */
    protected array $unavailableUntil = [];

    /**
     * Attempt the given method on all stores.
     */
    protected function attemptOnAllStores(string $method, array $arguments)
    {
        [$lastException, $failedCaches] = [null, []];

        try {
            foreach ($this->stores as $store) {
                if ($this->isUnavailable($store)) {
                    $failedCaches[] = $store;

                    continue;
                }

                try {
                    $result = $this->store($store)->{$method}(...$arguments);

                    unset($this->unavailableUntil[$store]);

                    return $result;
                } catch (Throwable $e) {
                    $lastException = $e;
                    $failedCaches[] = $store;

                    $this->markUnavailable($store, $e);
                }
            }
        } finally {
            $this->failingCaches = $failedCaches;
        }

        throw $lastException ?? new RuntimeException('All failover cache stores failed.');
    }

    /**
     * Get a lock instance that fails over between the configured stores.
     */
    public function lock($name, $seconds = 0, $owner = null)
    {
        [$stores, $factories] = $this->lockFactories(
            fn (string $store, string $lockOwner): LockContract => $this->store($store)
                ->lock($name, $seconds, $lockOwner),
        );

        return new ResilientFailoverLock(
            $factories,
            $name,
            (int) $seconds,
            $owner,
            function (string $store, Throwable $e): void {
                $this->markUnavailable($store, $e);
            },
            $stores,
        );
    }

    /**
     * Restore a lock instance that fails over between the configured stores.
     */
    public function restoreLock($name, $owner)
    {
        [$stores, $factories] = $this->lockFactories(
            fn (string $store, string $lockOwner): LockContract => $this->store($store)
                ->restoreLock($name, $lockOwner),
        );

        return new ResilientFailoverLock(
            $factories,
            $name,
            0,
            $owner,
            function (string $store, Throwable $e): void {
                $this->markUnavailable($store, $e);
            },
            $stores,
        );
    }

    /**
     * Build lock factories for every currently available store.
     *
     * @param  callable(string, string): LockContract  $factory
     * @return array{0: array<int, string>, 1: array<int, \Closure(string): LockContract>}
     */
    protected function lockFactories(callable $factory): array
    {
        $stores = array_values(array_filter(
            $this->stores,
            fn (string $store): bool => ! $this->isUnavailable($store),
        ));

        if ($stores === []) {
            $stores = $this->stores;
        }

        $factories = array_map(
            fn (string $store): \Closure => fn (string $lockOwner): LockContract => $factory($store, $lockOwner),
            $stores,
        );

        return [$stores, $factories];
    }

    /**
     * Determine whether the given store is currently skipped after a failure.
     */
    protected function isUnavailable(string $store): bool
    {
        $until = $this->unavailableUntil[$store] ?? null;

        if ($until === null) {
            return false;
        }

        if ($until <= microtime(true)) {
            unset($this->unavailableUntil[$store]);

            return false;
        }

        return true;
    }

    /**
     * Mark the given store unavailable for a short cooldown period.
     */
    protected function markUnavailable(string $store, Throwable $e): void
    {
        $this->unavailableUntil[$store] = microtime(true) + self::RETRY_AFTER_SECONDS;

        if (! in_array($store, $this->failingCaches, true)) {
            $this->events->dispatch(new CacheFailedOver($store, $e));
        }
    }
}
