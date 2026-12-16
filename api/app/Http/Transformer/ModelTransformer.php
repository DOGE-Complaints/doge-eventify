<?php

namespace App\Http\Transformer;

use Relaqser;
use Request;
use Illuminate\Database\Eloquent\Model;
use League\Fractal\TransformerAbstract;

class ModelTransformer extends TransformerAbstract
{
    /**
     * Turn this item object into a generic array.
     *
     * @param  Model  $model
     * @return array
     */
    public function transform(Model $model)
    {
        // To array
        $response = $model->toArray();

        // Remove all keys started with underscore
        $response = array_diff_key($response, array_flip(preg_grep('/^_/', array_keys($response))));

        // Put keys in camelCase
        $response = Relaqser::camelizeArray($response);

        if ($fields = Relaqser::getFieldsFromRequest()) {
            $response = $this->intersectRecursive($response, $fields);
        }

        return $response;
    }

    protected function intersectRecursive(&$array, &$keys)
    {
        if (!is_array($array) || !is_array($keys)) {
            return $array ?? $keys;
        }

        $ret = [];

        foreach (array_keys($keys) as $key) {
            if ($key === '*' && is_array($array)) {
                foreach ($array as $nestedKey => $nestedVal) {
                    $ret[$nestedKey] = $this->intersectRecursive($array[$nestedKey], $keys[$key]);
                }
            }

            if (array_key_exists($key, $array)) {
                $ret[$key] = $this->intersectRecursive($array[$key], $keys[$key]);
            }
        }

        return $ret;
    }
}