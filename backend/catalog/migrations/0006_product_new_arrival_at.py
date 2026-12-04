from django.db import migrations, models
from django.db.models import F
import django.utils.timezone


def backfill_new_arrival_at(apps, schema_editor):
    Product = apps.get_model('catalog', 'Product')
    Product.objects.update(new_arrival_at=F('created_at'))


class Migration(migrations.Migration):

    dependencies = [
        ('catalog', '0005_product_is_upcoming'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='new_arrival_at',
            field=models.DateTimeField(default=django.utils.timezone.now),
        ),
        migrations.AlterField(
            model_name='product',
            name='is_new_arrival',
            field=models.BooleanField(default=False, help_text='Keep the NEW badge within the 30-day window'),
        ),
        migrations.RunPython(backfill_new_arrival_at, migrations.RunPython.noop),
    ]
