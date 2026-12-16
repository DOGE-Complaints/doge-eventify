<table>
    @foreach($data as $title => $value)
    <tr>
        <td>{{$title}}</td>
        @if (is_array($value))
            <td>{{json_encode($value)}}</td>
        @else
            <td>{{$value}}</td>
        @endif
    </tr>
    @endforeach
</table>