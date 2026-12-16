<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class AttachRolesDetachOrgs extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        $adminRole = \App\Role::whereName('admin')->first();
        \App\User::findMany([1,2,3,4,5,6,7,8,9,10])->each(function (\App\User $user) use ($adminRole) {
            $user->organisers()->sync([]);
            $user->roles()->sync([$adminRole->id]);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        //
    }
}
