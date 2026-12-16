<?php

namespace App\Eloquent\Concerns;

use App\Role;
use Illuminate\Database\Eloquent\Model;

/**
 * @mixin Model
 * @property \Illuminate\Database\Eloquent\Collection|Role[] roles
 */
trait HasRoles
{
    /**
     * Many-to-Many relations with Role.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsToMany
     */
    public function roles()
    {
        return $this->belongsToMany(Role::class);
    }

    /**
     * Checks if the user has a role by its name.
     *
     * @param string|array $name       Role name or array of role names.
     * @param bool         $requireAll All roles in the array are required.
     *
     * @return bool
     */
    public function hasRole($name, $requireAll = false)
    {
        if (is_array($name)) {
            foreach ($name as $roleName) {
                $hasRole = $this->hasRole($roleName);

                if ($hasRole && !$requireAll) {
                    return true;
                } elseif (!$hasRole && $requireAll) {
                    return false;
                }
            }

            // If we've made it this far and $requireAll is FALSE, then NONE of the roles were found
            // If we've made it this far and $requireAll is TRUE, then ALL of the roles were found.
            // Return the value of $requireAll;
            return $requireAll;
        }

        return $this->roles->contains('name', $name);
    }

    /**
     * Alias to eloquent many-to-many relation's attach() method.
     *
     * @param mixed $role
     * @return $this
     */
    public function attachRole($role)
    {
        if ($role instanceof Role) {
            $role = $role->getKey();
        } elseif (is_array($role) && array_key_exists('id', $role)) {
            $role = $role['id'];
        }

        if (!$this->roles()->where('user_id', $this->id)->exists()) {
            $this->roles()->attach($role);
        }

        return $this->load('roles');
    }

    /**
     * Alias to eloquent many-to-many relation's detach() method.
     *
     * @param mixed $role
     * @return $this
     */
    public function detachRole($role)
    {
        if ($role instanceof Role) {
            $role = $role->getKey();
        } elseif (is_array($role) && array_key_exists('id', $role)) {
            $role = $role['id'];
        }

        if ($this->roles()->where('user_id', $this->id)->exists()) {
            $this->roles()->detach($role);
        }

        return $this->load('roles');
    }

    /**
     * Attach multiple roles to a user
     *
     * @param mixed $roles
     * @return $this
     */
    public function attachRoles($roles)
    {
        foreach ($roles as $role) {
            $this->attachRole($role);
        }

        return $this->load('roles');
    }

    /**
     * Detach multiple roles from a user
     *
     * @param mixed $roles
     * @return $this
     */
    public function detachRoles($roles)
    {
        foreach ($roles as $role) {
            $this->detachRole($role);
        }

        return $this->load('roles');
    }

    public function detachAllRoles()
    {
        $this->roles()->sync([]);

        return $this->load('roles');
    }
}
