<?php

namespace App\Eloquent\Observers;

use App\Enums\UrlTypeEnum;
use App\Url;

class UrlObserver
{
    /**
     * Listen to the Url saving event.
     *
     * @param Url $url
     */
    public function saving(Url $url)
    {
        if ($url->type !== UrlTypeEnum::EXTERNAL_SIGNUP) {
            $url->type = strtoupper(getUrlType($url->url));
        }
    }
}