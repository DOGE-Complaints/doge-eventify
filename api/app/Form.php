<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use App\Eloquent\Concerns\Userstamps;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * App\Form
 *
 * @SWG\Definition (
 *     definition="NewForm",
 *     required={"title"},
 *     @SWG\Property(
 *          property="title",
 *          type="string",
 *          description="Form title",
 *          example="My custom form title"
 *    ),
 *    @SWG\Property(
 *          property="organiserId",
 *          type="integer",
 *          description="Organiser id",
 *          example="12"
 *    ),
 *    @SWG\Property(
 *          property="fileMediaId",
 *          type="integer",
 *          description="Media id",
 *          example="1"
 *    ),
 *    @SWG\Property(
 *          property="jsonSchema",
 *          type="string",
 *          description="JSON schema",
 *          example="{}"
 *    ),
 *    @SWG\Property(
 *          property="uiSchema",
 *          type="string",
 *          description="UI schema",
 *          example="{}"
 *    ),
 *    @SWG\Property(
 *          property="data",
 *          type="string",
 *          description="Form data",
 *          example="{}"
 *    ),
 *    @SWG\Property(
 *          property="lang",
 *          type="string",
 *          description="Form language",
 *          example="en"
 *    )
 * )
 * @SWG\Definition (
 *     definition="Form",
 *     allOf = {
 *          { "$ref": "#/definitions/NewForm" },
 *          { "$ref": "#/definitions/Timestamps" },
 *          { "$ref": "#/definitions/Userstamps" },
 *          { "required": {"id"} }
 *     }
 * )
 * @property int $id
 * @property int $organiser_id
 * @property int|null $file_media_id
 * @property string $title
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property int $created_by
 * @property int $updated_by
 * @property int|null $deleted_by
 * @property mixed|null $json_schema
 * @property mixed|null $ui_schema
 * @property mixed|null $data
 * @property string|null $lang
 * @property string|null $organiser_email_tmpl
 * @property string|null $client_email_tmpl
 * @property string|null $deleted_at
 * @property-read \App\User $creator
 * @property-read \App\User $editor
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\TicketConfig[] $ticketConfigs
 * @method static bool|null forceDelete()
 * @method static \Illuminate\Database\Query\Builder|\App\Form onlyTrashed()
 * @method static bool|null restore()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereClientEmailTmpl($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereData($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereDeletedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereFileMediaId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereJsonSchema($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereLang($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereOrganiserEmailTmpl($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereUiSchema($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Form whereUpdatedBy($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Form withTrashed()
 * @method static \Illuminate\Database\Query\Builder|\App\Form withoutTrashed()
 * @mixin \Eloquent
 */
class Form extends Model
{
    use Userstamps;
    use SoftDeletes;
    use Organising;

    protected $fillable = [
        'title',
        'json_schema',
        'ui_schema',
        'data',
        'lang'
    ];

    public function ticketConfigs() : BelongsToMany
    {
        return $this->BelongsToMany(TicketConfig::class);
    }
}
