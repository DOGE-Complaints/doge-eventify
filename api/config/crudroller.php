<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Main CRUD controller class name
    |--------------------------------------------------------------------------
    |
    | Class name of your implementation of the
    | Crudroller controller abstract class
    |
    */
    'crud_controller_class' => \App\Controllers\CrudController::class,

    /*
    |--------------------------------------------------------------------------
    | Base CRUD request class name
    |--------------------------------------------------------------------------
    |
    | This Request will be used with all requests
    | with FormRequest param in the methods of
    | the main CRUD controller
    |
    */
    //'crud_request_class' => \App\Requests\CrudRequest::class,
];