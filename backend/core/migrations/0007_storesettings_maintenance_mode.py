from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0006_cap_new_arrival_days'),
    ]

    operations = [
        migrations.AddField(
            model_name='storesettings',
            name='maintenance_mode',
            field=models.BooleanField(default=False),
        ),
    ]
