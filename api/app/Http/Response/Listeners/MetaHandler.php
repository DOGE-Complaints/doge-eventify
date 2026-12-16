<?php

namespace App\Http\Response\Listeners;

use App\Events\ResponseWasMorphed;

class MetaHandler
{
    /**
     * Handle the event.
     *
     * @param  ResponseWasMorphed  $event
     * @return void
     */
    public function handle(ResponseWasMorphed $event)
    {
        if ($meta = $event->content['_meta'] ?? false) {
            unset($event->content['_meta']);

            $event->response->withHeaders([
                'X-Total' => $meta['pagination']['total'],
                'X-Count' => $meta['pagination']['count'],
                'X-Total-Pages' => $meta['pagination']['total_pages'],
                'X-Current-Page' => $meta['pagination']['current_page'],
            ]);
        }
    }
}