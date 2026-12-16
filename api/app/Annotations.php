<?php

use Swagger\Annotations as SWG;

/**
 * @SWG\Swagger(
 *     basePath="/api",
 *     schemes={"https", "http"},
 *     host=L5_SWAGGER_CONST_HOST,
 *     @SWG\Info(
 *         version="1.0.0",
 *         title="Swagger UI for Eventify Life API",
 *         description="Swagger UI for Eventify Life API",
 *         @SWG\Contact(
 *             email="support@evt.life"
 *         ),
 *     )
 * )
 */
/**
 * @SWG\SecurityScheme(
 *     securityDefinition="bearer",
 *     type="apiKey",
 *     name="Authorization",
 *     in="header"
 * )
 */
/**
 * @SWG\Definition(
 *     definition="Timestamps",
 *     @SWG\Property(
 *          property="created_at",
 *          type="string",
 *          format="date-time",
 *          description="Creation date",
 *          example="2018-05-01 00:00:00"
 *     ),
 *     @SWG\Property(
 *          property="updated_at",
 *          type="string",
 *          format="date-time",
 *          description="Last updated",
 *          example="2018-05-01 00:00:00"
 *     )
 * )
 */
/**
 * @SWG\Definition(
 *     definition="Userstamps",
 *     @SWG\Property(
 *          property="created_by",
 *          type="integer",
 *          format="int32",
 *          description="user ID that added the entry",
 *          example="1"
 *     ),
 *     @SWG\Property(
 *          property="updated_by",
 *          type="integer",
 *          format="int32",
 *          description="user ID that change the entry",
 *          example="1"
 *     )
 * )
 */