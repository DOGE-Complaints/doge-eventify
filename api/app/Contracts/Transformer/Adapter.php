<?php

namespace App\Contracts\Transformer;

use App\Http\Request;
use App\Transformer\Binding;

interface Adapter
{
    /**
     * Transform a response with a transformer.
     *
     * @param mixed                          $response
     * @param object                         $transformer
     * @param \App\Transformer\Binding $binding
     * @param \App\Http\Request        $request
     *
     * @return array
     */
    public function transform($response, $transformer, Binding $binding, Request $request);
}
