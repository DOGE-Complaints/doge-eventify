<?php

namespace App\Controllers;

use App\Exceptions\ApiValidationException;
use Auth;
use App\Organiser;
use App\Http\Controllers\Controller;
use App\Requests\OrganiserMediaStoreRequest;
use Spatie\MediaLibrary\FileAdder\FileAdder;
use App\Eloquent\Media;

class OrganiserMediaController extends Controller
{
    /**
     * Store a newly created resource in storage.
     *
     * @param OrganiserMediaStoreRequest  $request
     * @param Organiser                   $organiser
     *
     * @return \Illuminate\Http\Response
     */
    public function store(OrganiserMediaStoreRequest $request, Organiser $organiser)
    {
        $media = [];

        foreach ($organiser->addAllMediaFromRequest() as $fileAdder) {
            $media[] = $fileAdder->toMediaCollection();
        }

        return response($media);
    }

    public function index(Organiser $organiser)
    {
        return response($organiser->getMedia());
    }

    /**
     * Display specific media
     *
     * @param Organiser $organiser
     * @param Media     $media
     *
     * @return \Illuminate\Http\Response
     */
    public function show(Organiser $organiser, Media $media)
    {
        return response($media);
    }

    /**
     * Perform manipulations on media
     *
     * @param Organiser $organiser
     * @param Media     $media
     *
     * @return \Illuminate\Http\Response
     */
    public function manipulate(Organiser $organiser, Media $media)
    {
        $manipulations = \Request::all();

        $media->manipulations = array_reduce(
            array_keys($sizes = config('medialibrary.thumbnails')),
            function ($result, $size) use ($sizes, $manipulations, $media) {
                foreach ($manipulations as $manipulation => $dimensions) {
                    // If not all dimensions is present, throw the exception
                    if ($missedKeys = array_diff_key(array_flip(['w', 'h', 'x', 'y']), $dimensions)) {
                        throw new ApiValidationException([$manipulation => array_keys($missedKeys)]);
                    }

                    $w = $media->width * $dimensions['w'] / 100;
                    $h = $media->height * $dimensions['h'] / 100;
                    $x = $media->width * $dimensions['x'] / 100;
                    $y = $media->height * $dimensions['y'] / 100;

                    $result[$manipulation . '-' . $size] = [
                        ['manualCrop' => "$w,$h,$x,$y"],
                        ['width' => $sizes[$size][0], 'height' => $sizes[$size][1]],
                    ];
                }

                return $result;
            },
            []
        );

        $media->setCustomProperty('manipulations', $manipulations)->save();

        return response($media);
    }
}
