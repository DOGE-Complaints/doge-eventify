<?php

return [
    /*
     |--------------------------------------------------------------------------
     | Laravel CORS
     |--------------------------------------------------------------------------
     |

     | allowedOrigins, allowedHeaders and allowedMethods can be set to array('*')
     | to accept any value.
     |
     */
    'supportsCredentials' => false,
    'allowedOrigins' => ['*'],
    'allowedHeaders' => ['*'],
    'allowedMethods' => ['*'],
    'exposedHeaders' => [
        'Authorization',
        'X-Count',
        'X-Current-Page',
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-Total',
        'X-Total-Pages',
    ],
    'maxAge' => 0,
    'hosts' => [],
];

