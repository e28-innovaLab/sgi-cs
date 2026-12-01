from django.db import migrations


def cargar_estados(apps, schema_editor):
    EstadoReserva = apps.get_model('reservas', 'EstadoReserva')
    db_alias = schema_editor.connection.alias

    estados = [
        'Pendiente',
        'Confirmada',
        'Cancelada',
        'Rechazada',
        'Finalizada',
    ]

    for estado in estados:
        EstadoReserva.objects.using(db_alias).get_or_create(
            estado=estado
        )


class Migration(migrations.Migration):

    dependencies = [
        ('reservas', '0018_alter_actividad_tipo'),
    ]

    operations = [
        migrations.RunPython(
            cargar_estados,
            migrations.RunPython.noop,
        ),
    ]
