<?php

namespace App\Controllers;

use App\Eloquent\Interfaces\Searchable;
use App\Events\CrudrollerIndexBegin;
use Shanginn\Relaqs\Eloquent\Concerns\RelaqsScopes;
use Shanginn\Relaqs\Eloquent\Interfaces\Filtratable;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Throwable;
use App\Exceptions\ApiException;
use App\Exceptions\ModelValidationException;
use App\Exceptions\ApiValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;

use DB;
use Schema;
use Relaqser;
use Log;

use App\Http\Controllers\Controller;
use Shanginn\Crudroller\Interfaces\Crudroller;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Pagination\LengthAwarePaginator;
use Auth;

class CrudController extends Controller implements Crudroller
{
    /**
     * @var \App\User|null
     */
    protected $user;

    public function __construct()
    {
        $this->user = Auth::user();
    }

    /**
     * Display a listing of the resource.
     *
     * @param \Illuminate\Database\Eloquent\Model $model
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Model $model)
    {
        // Get only specified fields
        if ($fields = Relaqser::getFieldsFromRequest()) {
            $fields = array_keys(Relaqser::normalizeArray($fields, $model));

            /** @var \App\Eloquent\BaseModel $model */
            $model::addFieldsScope($fields);
        }

        // Order by
        if ($orders = Relaqser::getOrderByFieldsFromRequest()) {
            if ($fields) {
                // Sort only by provided fields
                $orders = array_intersect_key($orders, array_flip($fields));
            }

            // Special case for translations
            if ($model->hasTranslations()) {
                /** @var $model \Shanginn\Yalt\Eloquent\Concerns\Translatable */
                $model::addOrderByTranslatableScope(
                    $transOrders = $model->translatableFromArray($orders)
                );

                // Remove translatable fields from orders array
                $orders = array_diff_key($orders, $transOrders);
            }

            /** @var \App\Eloquent\BaseModel $model */
            $model::addOrderByScope($orders);
        }

        $filterFields = array_merge(
            Schema::getColumnWithTypesListing($model->getTable()),
            $model->getFilterFields()
        );

        if ($model instanceof Filtratable) {
            Relaqser::filtrate($model, $filterFields);
        }

        if (($search = \Request::get('search', false)) && $model instanceof Searchable) {
            $model::addSearchScope($search);
        }

        if (method_exists($model, 'addRelaqsScopes')) {
            $model::addRelaqsScopes();
        }

        // Too unpredictable...
//        $query = ($with = Relaqser::getWithFromRequest()) ?
//            $model->query()->with($with) :
//            $model->query();

        if (\Request::get('count', null)) {
            return response([
                'count' => $model->count()
            ]);
        }

        $query = method_exists($model, 'getCrudWith') ?
            $model->query()->with($model->getCrudWith()) :
            $model->query();

        //dd($model->getEagerLoads());
        //dd($query->toSql(), $query->getBindings());

        $data = Relaqser::paginate($query);

        return response($data);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Foundation\Http\FormRequest $request
     * @param  \Illuminate\Database\Eloquent\Model $model
     * @return \Illuminate\Http\Response
     * @throws Throwable
     */
    public function store(FormRequest $request, Model $model)
    {
        try {
            /** @var \App\Eloquent\BaseModel  $model */
            $data = Relaqser::normalizeArray($request->toArray(), $model);

            Log::info('Crud data: ' . json_encode($data));

            DB::transaction(function () use ($model, $data) {
                $model->fill($data)->save();
            });
        } catch (ModelValidationException $e) {
            throw new ApiValidationException(
                Relaqser::camelizeArray($e->getErrors()->add('model_data', $e->getModel()->toArray())->toArray()),
                $e,
                sprintf(
                    "Validation error while creating %s. Model %s failed with message: %s",
                    class_basename($model),
                    class_basename($e->getModel()),
                    $e->getMessage()
                )
            );
        } catch (ModelNotFoundException $e) {
            throw new ApiValidationException([], $e, sprintf(
                "Error while creating %s. Model %s with ids %s is not found",
                class_basename($model),
                explode('\\', $e->getModel())[1],
                implode(', ', $e->getIds())
            ));
        } catch (Throwable $e) {
            Log::error('Store error:' . $e->getMessage());

            throw $e;
        }

        return response($model, 201);
    }

    /**
     * Display the specified resource.
     *
     * @param  Model $item
     *
     * @return \Illuminate\Http\Response
     */
    public function show(Model $item)
    {
        /** @var \App\Eloquent\BaseModel $item */

        $item->load(array_merge(
            Relaqser::getWithFromRequest() ?? [],
            method_exists($item, 'getCrudWith') ?
                $item->getCrudWith() : []
        ));

        return response($item);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Foundation\Http\FormRequest  $request
     * @param  Model  $item
     *
     * @return \Illuminate\Http\Response
     */
    public function update(FormRequest $request, Model $item)
    {
        if (!$this->user->canUpdate($item)) {
            throw new AccessDeniedHttpException();
        }

        try {
            /** @var \App\Eloquent\BaseModel  $item */
            $data = Relaqser::normalizeArray($request->toArray(), $item);

            Log::info('Crud data: ' . json_encode($data));

            DB::transaction(function () use ($item, $data) {
                $item->fill($data)->save();
            });

            Log::info('Model after save: ' . $item->toJson());
        } catch (ModelValidationException $e) {
            throw new ApiValidationException(
                Relaqser::camelizeArray($e->getErrors()->add('model_data', $e->getModel()->toArray())->toArray()),
                $e,
                sprintf(
                    "Validation error while updating %s. Model %s failed with message: %s",
                    class_basename($item),
                    class_basename($e->getModel()),
                    $e->getMessage()
                )
            );
        } catch (ModelNotFoundException $e) {
            throw new ApiValidationException([], $e, sprintf(
                "Error while updating %s. Model %s with ids %s is not found",
                class_basename($item),
                explode('\\', $e->getModel())[1],
                implode(', ', $e->getIds())
            ));
        } catch (Throwable $e) {
            Log::error('Update error: ' . $e->getMessage());

            throw new ApiException($e);
        }

        return response($item);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  Model $item
     * @param  FormRequest $request
     *
     * @return \Illuminate\Http\Response
     */
    public function destroy(Model $item, FormRequest $request)
    {
        if (!$this->user->canDestroy($item)) {
            throw new AccessDeniedHttpException();
        }

        $item->delete();

        return response($item);
    }
}
