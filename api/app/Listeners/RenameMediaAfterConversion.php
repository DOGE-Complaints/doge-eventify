<?php

namespace App\Listeners;

use Spatie\MediaLibrary\Events\ConversionHasBeenCompleted;
use Spatie\MediaLibrary\Helpers\File;

class RenameMediaAfterConversion
{
    public function handle(ConversionHasBeenCompleted $event)
    {
        $conversionName = $event->conversion->getName();
        $extension = $event->conversion->getResultExtension();
        $path = pathinfo($event->media->getPath($conversionName), PATHINFO_DIRNAME);

        $oldFileName = pathinfo($event->media->file_name, PATHINFO_FILENAME) .
            '-' . $conversionName. '.' . $extension;

        $newFileName = $conversionName. '.' . $extension;

        File::renameInDirectory($path . '/' .$oldFileName, $newFileName);
    }
}
