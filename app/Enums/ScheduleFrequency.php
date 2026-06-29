<?php

namespace App\Enums;

enum ScheduleFrequency: string
{
    case Once = 'once';
    case Hourly = 'hourly';
    case Daily = 'daily';
    case Weekly = 'weekly';
    case Monthly = 'monthly';
    case Cron = 'cron';

    public function label(): string
    {
        return match ($this) {
            self::Once => 'One Time',
            self::Hourly => 'Hourly',
            self::Daily => 'Daily',
            self::Weekly => 'Weekly',
            self::Monthly => 'Monthly',
            self::Cron => 'Custom (Cron)',
        };
    }
}
