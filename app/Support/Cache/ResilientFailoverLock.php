<?php

namespace App\Support\Cache;

use Illuminate\Cache\Lock;
use Illuminate\Contracts\Cache\Lock as LockContract;
use RuntimeException;
use Throwable;

class ResilientFailoverLock extends Lock
{
    /**
     * @var array<int, \Closure(string): LockContract>
     */
    protected array $factories;

    /**
     * @var array<int, string>
     */
    protected array $stores;

    /**
     * @var callable(string, Throwable): void
     */
    protected $onFailure;

    protected ?LockContract $activeLock = null;

    /**
     * @param  array<int, \Closure(string): LockContract>  $factories
     * @param  array<int, string>  $stores
     * @param  callable(string, Throwable): void  $onFailure
     */
    public function __construct(
        array $factories,
        string $name,
        int $seconds,
        ?string $owner,
        callable $onFailure,
        array $stores,
    ) {
        parent::__construct($name, $seconds, $owner);

        $this->factories = $factories;
        $this->stores = $stores;
        $this->onFailure = $onFailure;
    }

    /**
     * Acquire the lock from the first reachable store.
     */
    public function acquire()
    {
        $this->activeLock = null;

        $lastException = null;

        foreach ($this->factories as $index => $factory) {
            try {
                $lock = $factory($this->owner);

                if ($lock->acquire()) {
                    $this->activeLock = $lock;

                    return true;
                }

                // The store was reachable and reported that the lock is held.
                return false;
            } catch (Throwable $e) {
                $lastException = $e;

                ($this->onFailure)($this->stores[$index], $e);
            }
        }

        throw $lastException ?? new RuntimeException('All failover cache lock stores failed.');
    }

    /**
     * Release the lock that was acquired successfully.
     */
    public function release()
    {
        $lock = $this->activeLock;

        $this->activeLock = null;

        return $lock !== null && $lock->release();
    }

    /**
     * Release the lock disregarding ownership.
     */
    public function forceRelease()
    {
        $lastException = null;

        foreach ($this->factories as $index => $factory) {
            try {
                $factory($this->owner)->forceRelease();

                return;
            } catch (Throwable $e) {
                $lastException = $e;

                ($this->onFailure)($this->stores[$index], $e);
            }
        }

        if ($lastException !== null) {
            throw $lastException;
        }
    }

    /**
     * Determine the current owner of the active lock, if any.
     */
    protected function getCurrentOwner()
    {
        if ($this->activeLock === null) {
            return null;
        }

        if ($this->activeLock instanceof Lock && $this->activeLock->isOwnedBy($this->owner)) {
            return $this->owner;
        }

        return null;
    }
}
