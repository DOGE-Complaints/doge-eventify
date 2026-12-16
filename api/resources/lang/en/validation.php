<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | The following language lines contain the default error messages used by
    | the validator class. Some of these rules have multiple versions such
    | as the size rules. Feel free to tweak each of these messages here.
    |
    */

    'accepted'             => 'FIELD_ACCEPTED',
    'active_url'           => 'FIELD_ACTIVE_URL',
    'after'                => 'FIELD_AFTER',
    'alpha'                => 'FIELD_ALPHA',
    'alpha_dash'           => 'FIELD_ALPHA_DASH',
    'alpha_num'            => 'FIELD_ALPHA_NUM',
    'array'                => 'FIELD_ARRAY',
    'before'               => 'FIELD_DATE_BEFORE|:date',
    'between'              => 'FIELD_BETWEEN|:min,:max',
    'between.numeric'      => 'FIELD_NUMERIC_BETWEEN|:min,:max',
    'boolean'              => 'FIELD_BOOLEAN',
    'confirmed'            => 'FIELD_CONFIRMED',
    'date'                 => 'FIELD_DATE',
    'date_format'          => 'FIELD_DATE_FORMAT|:format',
    'date_format_default'  => 'FIELD_DATE_FORMAT|' . config('app.date_format'),
    'different'            => 'FIELD_DIFFERENT',
    'digits'               => 'FIELD_DIGITS',
    'digits_between'       => 'FIELD_DIGITS_BETWEEN|:min,:max',
    'dimensions'           => 'FIELD_DIMENSIONS',
    'distinct'             => 'FIELD_DISTINCT',
    'email'                => 'FIELD_EMAIL',
    'exists'               => 'FIELD_EXISTS',
    'file'                 => 'FIELD_FILE',
    'filled'               => 'FIELD_REQUIRED',
    'image'                => 'FIELD_IMAGE',
    'in'                   => 'FIELD_IN',
    'in_array'             => 'FIELD_IN_ARRAY|:other',
    'integer'              => 'FIELD_INTEGER',
    'ip'                   => 'FIELD_IP',
    'json'                 => 'FIELD_JSON',
    'max'                  => 'FIELD_MAX|:max',
    'max.numeric'          => 'FIELD_NUMERIC_MAX|:max',
    'mimes'                => 'FIELD_MIMES|:values',
    'mimetypes'            => 'FIELD_MIMETYPES|:values',
    'min'                  => 'FIELD_MIN|:min',
    'min.numeric'          => 'FIELD_NUMERIC_MIN|:min',
    'not_in'               => 'FIELD_NOT_IN',
    'numeric'              => 'FIELD_NUMERIC',
    'present'              => 'FIELD_PRESENT',
    'regex'                => 'FIELD_REGEX',
    'required'             => 'FIELD_REQUIRED',
    'required_if'          => 'FIELD_REQUIRED_IF|:other,:value',
    'required_unless'      => 'FIELD_REQUIRED_UNLESS',
    'required_with'        => 'FIELD_REQUIRED_WITH',
    'required_with_all'    => 'FIELD_REQUIRED_WITH_ALL',
    'required_without'     => 'FIELD_REQUIRED_WITHOUT',
    'required_without_all' => 'FIELD_REQUIRED_WITHOUT_ALL',
    'same'                 => 'FIELD_SAME|:other',
    'size'                 => 'FIELD_SIZE|:size',
    'string'               => 'FIELD_STRING',
    'timezone'             => 'FIELD_TIMEZONE',
    'unique'               => 'FIELD_UNIQUE',
    'uploaded'             => 'FIELD_UPLOADED',
    'url'                  => 'FIELD_URL',

    'org_media_exists'     => 'ORGANISER_MEDIA_EXISTS',
    'enum_class'           => 'FIELD_ENUM|:enum',
    'lang_iso'             => 'FIELD_VALID_LOCALE',

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | Here you may specify custom validation messages for attributes using the
    | convention "attribute.rule" to name the lines. This makes it quick to
    | specify a specific custom language line for a given attribute rule.
    |
    */

    'custom' => [
        'password' => [
            'password' => 'FIELD_PASSWORD',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Attributes
    |--------------------------------------------------------------------------
    |
    | The following language lines are used to swap attribute place-holders
    | with something more reader friendly such as E-Mail Address instead
    | of "email". This simply helps us make messages a little cleaner.
    |
    */

    'attributes' => [],

];
