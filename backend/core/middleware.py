from django.http import JsonResponse


class MaintenanceModeMiddleware:
    """Block customer-facing API access while leaving status, authentication, and staff admin routes available."""

    allowed_paths = {'/api/health/', '/api/liveness/', '/api/settings/'}

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        path = request.path_info
        if path.startswith('/api/'):
            if path in self.allowed_paths or path.startswith(('/api/auth/', '/api/admin/')):
                return self.get_response(request)
        elif not path.startswith('/media/'):
            return self.get_response(request)

        from .models import StoreSettings
        if StoreSettings.objects.filter(pk=1, maintenance_mode=True).exists():
            return JsonResponse({
                'error': {
                    'code': 'maintenance_mode',
                    'message': 'The store is temporarily closed for maintenance. Please check back soon.',
                },
            }, status=503)
        return self.get_response(request)
