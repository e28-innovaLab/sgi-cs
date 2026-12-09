from django.test import SimpleTestCase
from django.urls import reverse


class HealthCheckTests(SimpleTestCase):
    def test_sonda_publica_sin_acceso_a_base_de_datos(self):
        for consultar in (self.client.get, self.client.head):
            with self.subTest(metodo=consultar.__name__):
                respuesta = consultar(reverse('healthz'))
                self.assertEqual(respuesta.status_code, 204)
                self.assertEqual(respuesta.content, b'')

    def test_sonda_admite_solo_metodos_de_lectura(self):
        self.assertEqual(self.client.post(reverse('healthz')).status_code, 405)
