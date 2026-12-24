from rest_framework import serializers


class CheckInRequestSerializer(serializers.Serializer):
    ticket_code = serializers.UUIDField(required=True)
