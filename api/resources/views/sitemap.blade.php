<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
@foreach($data as $loc => $item)
    <url>
        <loc>https://evt.life/{{ $path }}{{ $loc }}</loc>
@foreach ($item->title as $lang => $title)
        <xhtml:link
                rel="alternate"
                hreflang="{{ $lang }}"
                href="https://{{$lang}}.evt.life/{{ $path }}{{ $loc }}"
        />
@endforeach
    </url>
@endforeach
</urlset>