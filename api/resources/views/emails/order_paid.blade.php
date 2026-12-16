<table>
    <tr>
        <td>ID календаря: </td>
        <td>{{ $order->product_id }}</td>
    </tr>
    <tr>
        <td>userId: </td>
        <td>{{ $order->payer->id }}</td>
    </tr>
    <tr>
        <td>План оплаты: [id: {{ $order->plan_id }}]</td>
        <td>{{ $order->plan->duration }} {{ $order->plan->unit }} - {{ number_format($order->plan->cost / 100, 2, '.', '') }} {{ $order->plan->currency_iso }}</td>
    </tr>
    <tr>
        <td>Номер транзакции: </td>
        <td>{{ $order->payment_id }}</td>
    </tr>
    <tr>
        <td>Информация о транзакции: </td>
        <td><a href="https://www.mollie.com/dashboard/payments/{{ $order->payment_id }}">см. на mollie.com</a></td>
    </tr>
    <tr>
        <td>Дата создания платежа: </td>
        <td>{{ $order->created_at }}</td>
    </tr>
    <tr>
        <td>Дата оплаты: </td>
        <td>{{ $order->updated_at }}</td>
    </tr>
    <tr>
        <td>Количество месяцев: </td>
        <td>{{ $order->plan->duration }}</td>
    </tr>
</table>