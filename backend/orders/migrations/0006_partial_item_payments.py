from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


def backfill_verified_orders(apps, schema_editor):
    Order = apps.get_model('orders', 'Order')
    OrderItem = apps.get_model('orders', 'OrderItem')
    for order in Order.objects.filter(payment_status='verified').iterator():
        verified_at = order.payment_reviewed_at or order.updated_at or order.created_at
        OrderItem.objects.filter(order_id=order.pk).update(
            payment_verified_at=verified_at,
            payment_verified_by_id=order.payment_reviewed_by_id,
        )
        Order.objects.filter(pk=order.pk).update(
            delivery_fee_verified_at=verified_at,
            delivery_fee_verified_by_id=order.payment_reviewed_by_id,
        )


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0005_monthlyrevenueadjustment'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name='order',
            name='delivery_fee_verified_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='order',
            name='delivery_fee_verified_by',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to=settings.AUTH_USER_MODEL),
        ),
        migrations.AddField(
            model_name='orderitem',
            name='payment_verified_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='orderitem',
            name='payment_verified_by',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to=settings.AUTH_USER_MODEL),
        ),
        migrations.RunPython(backfill_verified_orders, migrations.RunPython.noop),
    ]
