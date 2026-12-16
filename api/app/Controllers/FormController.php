<?php

namespace App\Controllers;

use App\Form;
use App\Http\Controllers\Controller;
use App\Http\Response;
use App\Organiser;
use App\Requests\OrganiserFormRequest;
use Swagger\Annotations as SWG;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class FormController extends Controller
{

    /**
     * @SWG\Get(
     *     path="/organisers/{organiser}/forms",
     *     operationId="getFormsByOrganiserId",
     *     tags={"Forms"},
     *     summary="Get forms information",
     *     description="Returns forms list",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          default="12",
     *     ),
     *     @SWG\Response(response=200, description="Successful operation"),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=403, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     *     security={
     *         {"bearer": {}}
     *     }
     * )
     *
     * @param Organiser $organiser
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Organiser $organiser)
    {
        return response($organiser->forms()->get(['id', 'title']));
    }

    /**
     * @SWG\Get(
     *     path="/organisers/{organiser}/forms/{form}",
     *     operationId="getFormByFormId",
     *     tags={"Forms"},
     *     summary="Get specific form",
     *     description="Returns form",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          default="12",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *          in="path",
     *          type="integer",
     *          default="1",
     *     ),
     *     @SWG\Response(
     *         response=200,
     *         description="Successful operation",
     *         @SWG\Schema(
     *              ref="#/definitions/Form"
     *         )
     *     ),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=403, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     * )
     *
     * Display specific form
     *
     * @param Organiser $organiser
     * @param Form     $form
     *
     * @return \Illuminate\Http\JsonResponse
     *
     */
    public function show(Organiser $organiser, Form $form)
    {
        return response($organiser->forms()->findOrFail($form->id));
    }

    /**
     * @SWG\Post(
     *     path="/organisers/{organiser}/forms",
     *     tags={"Forms"},
     *     summary="Store form",
     *     operationId="addForm",
     *     description="Returns form",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="12",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *          in="body",
     *          @SWG\Schema(
     *              ref="#/definitions/NewForm"
     *          ),
     *          type="string",
     *          description="Form",
     *     ),
     *     @SWG\Response(
     *         response=201,
     *         description="Successful operation",
     *         @SWG\Schema(
     *              ref="#/definitions/Form"
     *         )
     *     ),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=401, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     *     security={
     *         {"bearer": {}}
     *     }
     * )
     *
     * Create mew form
     *
     * @param OrganiserFormRequest $request
     * @param Organiser $organiser
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Symfony\Component\HttpFoundation\Response
     */
    public function store(OrganiserFormRequest $request, Organiser $organiser)
    {
        $data = \Relaqser::normalizeArray($request->toArray(), new Form);

        return response($organiser->forms()->create($data), Response::HTTP_CREATED);
    }

    /**
     * @SWG\Patch(
     *     path="/organisers/{organiser}/forms/{form}",
     *     tags={"Forms"},
     *     summary="Update form",
     *     description="Returns form",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="12",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="1",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *            in="body",
     *          @SWG\Schema(
     *              ref="#/definitions/NewForm"
     *          ),
     *            type="string",
     *            description="Schema Form",
     *     ),
     *     @SWG\Response(
     *         response=200,
     *         description="Successful operation",
     *         @SWG\Schema(
     *              ref="#/definitions/Form"
     *         )
     *     ),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=401, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     *     security={
     *         {"bearer": {}}
     *     }
     * )
     *
     * Update specific form
     *
     * @param OrganiserFormRequest $request
     * @param Organiser $organiser
     * @param Form $form
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Symfony\Component\HttpFoundation\Response
     * @throws \Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException
     *
     */
    public function update(OrganiserFormRequest $request, Organiser $organiser, Form $form)
    {
        if (!\Auth::user()->canUpdate($form)) {
            throw new AccessDeniedHttpException();
        }

        $data = \Relaqser::normalizeArray($request->toArray(), $form);

        return response($organiser->forms()->save($form->fill($data)));
    }

    /**
     * @SWG\Delete(
     *     path="/organisers/{organiser}/forms/{form}",
     *     tags={"Forms"},
     *     summary="Delete form",
     *     description="Returns form",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="12",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="1",
     *     ),
     *     @SWG\Response(response=204, description="Successful operation"),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=401, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     *     security={
     *         {"bearer": {}}
     *     }
     * )
     *
     * Destroy specific form
     *
     * @param Organiser $organiser
     * @param Form $form
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Symfony\Component\HttpFoundation\Response
     *
     * @throws \Exception
     *
     */
    public function destroy(Organiser $organiser, Form $form)
    {
        if (!\Auth::user()->canDestroy($form)) {
            throw new AccessDeniedHttpException();
        }

        $organiser->forms()->findOrFail($form->id)->delete();

        return response($form);
    }

    /**
     * @SWG\Post(
     *     path="/organisers/{organiser}/forms/{form}/clone",
     *     tags={"Forms"},
     *     summary="Clone form",
     *     operationId="cloneForm",
     *     description="Returns form",
     *     @SWG\Parameter(
     *          name="organiser",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="12",
     *     ),
     *     @SWG\Parameter(
     *          name="form",
     *          in="path",
     *          type="integer",
     *          required=true,
     *          default="1",
     *     ),
     *     @SWG\Response(
     *         response=201,
     *         description="Successful operation",
     *         @SWG\Schema(
     *              ref="#/definitions/Form"
     *         )
     *     ),
     *     @SWG\Response(response=400, description="Bad request"),
     *     @SWG\Response(response=401, description="Unauthorized"),
     *     @SWG\Response(response=404, description="Resource Not Found"),
     *
     *     security={
     *         {"bearer": {}}
     *     }
     * )
     *
     * Clone specific form
     *
     * @param Organiser $organiser
     * @param Form $form
     *
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Symfony\Component\HttpFoundation\Response
     *
     */
    public function clone(Organiser $organiser, Form $form)
    {
        if (!\Auth::user()->canUpdate($form)) {
            throw new AccessDeniedHttpException();
        }

        $clonedForm = $form->replicate();
        $clonedForm->save();

        return response($clonedForm, Response::HTTP_CREATED);
    }
}