<?php

return [
    'sign_up' => [
        'validation_rules' => [
            'email' => 'required|email'
        ]
    ],

    'login' => [
        'validation_rules' => [
            'email' => 'required|email',
            'password' => 'required'
        ]
    ],

    'social_login' => [
        'validation_rules' => [
            'provider' => 'required',
            'access_token' => 'required'
        ]
    ],

    'forgot_password' => [
        'validation_rules' => [
            'email' => 'required|email'
        ]
    ],

    'reset_password' => [
        'release_token' => env('PASSWORD_RESET_RELEASE_TOKEN', false),
        'validation_rules' => [
            'email' => 'required',
            'token' => 'required',
            'password' => 'required|password'
        ]
    ],

    'confirm_email' => [
        'validation_rules' => [
            'email' => 'required|email',
            'confirmationCode' => 'required|digits:4',
            'password' => 'password'
        ]
    ]

];
