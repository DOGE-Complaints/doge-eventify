<?php

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Placeholder images for demo media (revival, phase 1).
 *
 * Generates a small pool of JPEGs with GD (nothing is stored in git) and links
 * every demo media row to its pool: public/media/{model_type}/{model_id}/{id}/conversions -> _demo/{pool}.
 * Safe to run on every container start (DEMO_MEDIA=true), because container disks are ephemeral.
 */
class DemoMediaSeeder extends Seeder
{
    const COLORS = [
        'concert' => [[108, 52, 131], [231, 76, 60]],
        'workshop' => [[22, 150, 136], [241, 196, 15]],
        'lecture' => [[44, 62, 80], [52, 152, 219]],
        'wellness' => [[39, 174, 96], [162, 217, 206]],
        'kids' => [[243, 156, 18], [236, 112, 99]],
        'expo' => [[52, 73, 94], [189, 195, 199]],
        'networking' => [[41, 128, 185], [142, 68, 173]],
        'sport' => [[192, 57, 43], [241, 148, 138]],
        'theatre' => [[120, 40, 31], [212, 172, 13]],
    ];

    public function run()
    {
        if (!function_exists('imagecreatetruecolor')) {
            $this->info('GD is not available, skipping demo images');

            return;
        }
        $root = public_path('media');
        $poolRoot = $root . '/_demo';
        @mkdir($poolRoot, 0775, true);

        $pools = DB::table('media')->get(['custom_properties'])->map(function ($m) {
            $p = json_decode($m->custom_properties, true);

            return isset($p['demo_pool']) ? $p['demo_pool'] : null;
        })->filter()->unique()->values();

        foreach ($pools as $pool) {
            $this->makePool($poolRoot . '/' . $pool, $pool);
        }

        $linked = 0;
        foreach (DB::table('media')->orderBy('id')->cursor() as $m) {
            $p = json_decode($m->custom_properties, true);
            if (empty($p['demo_pool'])) {
                continue;
            }
            $dir = "$root/{$m->model_type}/{$m->model_id}/{$m->id}";
            @mkdir($dir, 0775, true);
            $link = "$dir/conversions";
            if (is_link($link)) {
                unlink($link);
            }
            if (!file_exists($link)) {
                symlink('../../../_demo/' . $p['demo_pool'], $link);
            }
            $linked++;
        }
        $this->info(sprintf('DemoMediaSeeder: %d pools, %d media linked', count($pools), $linked));
    }

    protected function info($message)
    {
        if ($this->command) {
            $this->command->info($message);
        }
    }

    protected function makePool($dir, $pool)
    {
        if (file_exists("$dir/tiny.jpg")) {
            return;
        }
        @mkdir($dir, 0775, true);
        list($category, $variant) = array_pad(explode('-', $pool), 2, '0');
        $colors = isset(self::COLORS[$category]) ? self::COLORS[$category] : [[90, 90, 90], [200, 200, 200]];

        $master = $this->draw(1240, 848, $colors, (int) $variant, strtoupper($category));
        foreach (config('medialibrary.thumbnails') as $size => $dim) {
            $img = imagecreatetruecolor($dim[0], $dim[1]);
            imagecopyresampled($img, $master, 0, 0, 0, 0, $dim[0], $dim[1], 1240, 848);
            imagejpeg($img, "$dir/$size.jpg", 72);
            imagedestroy($img);
            // card-* and details-* conversions use the same picture
            copy("$dir/$size.jpg", "$dir/card-$size.jpg");
            copy("$dir/$size.jpg", "$dir/details-$size.jpg");
        }
        $tiny = imagecreatetruecolor(45, 45);
        imagecopyresampled($tiny, $master, 0, 0, 0, 0, 45, 45, 1240, 848);
        imagejpeg($tiny, "$dir/tiny.jpg", 40);
        imagedestroy($tiny);
        imagedestroy($master);
    }

    protected function draw($w, $h, array $colors, $variant, $label)
    {
        $img = imagecreatetruecolor($w, $h);
        list($a, $b) = $colors;
        for ($y = 0; $y < $h; $y++) {
            $t = $y / $h;
            $c = imagecolorallocate($img,
                (int) ($a[0] + ($b[0] - $a[0]) * $t),
                (int) ($a[1] + ($b[1] - $a[1]) * $t),
                (int) ($a[2] + ($b[2] - $a[2]) * $t));
            imageline($img, 0, $y, $w, $y, $c);
        }
        mt_srand(crc32($label . $variant));
        for ($i = 0; $i < 7 + $variant * 3; $i++) {
            $alpha = imagecolorallocatealpha($img, 255, 255, 255, mt_rand(85, 115));
            $r = mt_rand(60, 320);
            imagefilledellipse($img, mt_rand(0, $w), mt_rand(0, $h), $r, $r, $alpha);
        }

        // label: draw with the built-in font on a small canvas, then scale up
        $text = $label . ' · DEMO';
        $small = imagecreatetruecolor(strlen($text) * 9 + 8, 20);
        imagesavealpha($small, true);
        imagefill($small, 0, 0, imagecolorallocatealpha($small, 0, 0, 0, 127));
        imagestring($small, 5, 4, 2, $text, imagecolorallocate($small, 255, 255, 255));
        $scale = 4;
        imagecopyresampled($img, $small, 60, $h - 140, 0, 0, imagesx($small) * $scale, 20 * $scale, imagesx($small), 20);
        imagedestroy($small);

        return $img;
    }
}
