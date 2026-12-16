<?php

namespace App\Controllers;

use App\Http\Controllers\Controller;
use App\Format;
use Illuminate\Http\Request;
use Kalnoy\Nestedset\Collection;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class FormatController extends Controller
{
    /**
     * Display published formats as tree
     *
     * @return \Illuminate\Http\Response
     */
    public function asTree()
    {
        /** @var Collection $formats  */
        $formats = Format::wherePublished(true)->get();

        return response($formats->sortBy('title')->toTree());
    }

    /**
     * Display all formats as tree
     *
     * @return \Illuminate\Http\Response
     */
    public function allAsTree()
    {
        /** @var Collection $published  */
        $published = Format::wherePublished(true)->get();

        /** @var Collection $unpublished  */
        $unpublished = Format::wherePublished(false)->get();

        return response([
            'published' => $published->sortBy('title')->toTree(),
            'unpublished' => $unpublished->sortBy('title')->values()->toArray()
        ]);
    }

    public function setParent(Format $child, Format $parent)
    {
        $parent->appendNode($child);

        return response($child);
    }

    public function deleteMany(Request $request)
    {
        Format::destroy($request->get('ids', []));

        $formats = is_null($published = $request->get('published', null)) ?
            Format::get() :
            Format::wherePublished($published)->get();

        return response($formats->sortBy('title')->toTree());
    }

    /**
     * Publishing event
     *
     * @param  Format $format
     * @return \Illuminate\Http\Response
     */
    public function publish(Format $format)
    {
        if (!\Auth::user()->canUpdate($format)) {
            throw new AccessDeniedHttpException();
        }

        return response($format->publish());
    }

    /**
     * Unpublish event
     *
     * @param  Format $format
     * @return \Illuminate\Http\Response
     */
    public function unpublish(Format $format)
    {
        if (!\Auth::user()->canUpdate($format)) {
            throw new AccessDeniedHttpException();
        }

        return response($format->unpublish());
    }

    /**
     * Publishing event
     *
     * @param  Format $format
     * @return \Illuminate\Http\Response
     */
    public function publishSetParent(Format $format, Format $parent)
    {
        if (!\Auth::user()->canUpdate($format)) {
            throw new AccessDeniedHttpException();
        }

        $parent->appendNode($format->publish());

        return response($format);
    }

    /**
     * Unpublish event
     *
     * @param  Format $format
     * @return \Illuminate\Http\Response
     */
    public function unpublishSetParent(Format $format, Format $parent)
    {
        if (!\Auth::user()->canUpdate($format)) {
            throw new AccessDeniedHttpException();
        }

        $parent->appendNode($format->unpublish());

        return response($format);
    }

    public function getUnpublished()
    {
        return response(Format::wherePublished(false)->get());
    }
}