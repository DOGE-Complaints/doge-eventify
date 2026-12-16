<?php

namespace App\Http\Response\Format;

use Illuminate\Contracts\Support\Arrayable;
use Relaqser;

class PrettyJson extends Format
{
    /**
     * {@inheritdoc}
     */
    protected function encode($content)
    {
        return json_encode(
            Relaqser::camelizeArray($content),
            JSON_PRETTY_PRINT
        );
    }

    /**
     * {@inheritdoc}
     */
    public function formatEloquentModel($model)
    {
        return $this->encode($model->toArray());
    }

    /**
     * {@inheritdoc}
     */
    public function formatEloquentCollection($collection)
    {
        return $this->encode($collection->toArray());
    }

    /**
     * {@inheritdoc}
     */
    public function formatArray($content)
    {
        $content = $this->morphToArray($content);

        array_walk_recursive($content, function (&$value) {
            $value = $this->morphToArray($value);
        });

        return $this->encode($content);
    }

    /**
     * {@inheritdoc}
     */
    public function getContentType()
    {
        return 'application/json';
    }

    /**
     * Morph a value to an array.
     *
     * @param array|\Illuminate\Contracts\Support\Arrayable $value
     *
     * @return array
     */
    protected function morphToArray($value)
    {
        return $value instanceof Arrayable ? $value->toArray() : $value;
    }
}
