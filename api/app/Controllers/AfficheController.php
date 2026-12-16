<?php

namespace App\Controllers;

use App\Affiche;

class AfficheController
{
    /**
     * Retrieves published and approved Affiche by alias
     *
     * @param $alias
     * @return \Illuminate\Http\Response
     */
    public function byAlias($alias)
    {
        return response(Affiche::whereAlias($alias)->firstOrFail());
    }
}