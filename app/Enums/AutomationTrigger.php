<?php

namespace App\Enums;

enum AutomationTrigger: string
{
    case Schedule = 'schedule';
    case Webhook = 'webhook';
    case Manual = 'manual';
    case Event = 'event';

    public function label(): string
    {
        return match ($this) {
            self::Schedule => 'Schedule',
            self::Webhook => 'Webhook',
            self::Manual => 'Manual',
            self::Event => 'Event',
        };
    }
}
