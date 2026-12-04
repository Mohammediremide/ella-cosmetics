from django.core.validators import MaxValueValidator
from django.db import migrations, models


def cap_existing_new_arrival_days(apps, schema_editor):
    StoreSettings = apps.get_model('core', 'StoreSettings')
    StoreSettings.objects.filter(new_arrival_days__gt=30).update(new_arrival_days=30)


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0005_heroslide'),
    ]

    operations = [
        migrations.RunPython(cap_existing_new_arrival_days, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='storesettings',
            name='new_arrival_days',
            field=models.PositiveIntegerField(default=30, validators=[MaxValueValidator(30)]),
        ),
    ]
