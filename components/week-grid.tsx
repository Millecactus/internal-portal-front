import React from 'react';
import { format } from 'date-fns';
import { Building2, Home, Briefcase, Plus, GraduationCap, DoorOpen } from 'lucide-react';
import { Button } from './ui/button';
import { PresenceType } from '@/types/presence';
import { cn } from '@/lib/utils';

interface WeekGridProps {
  days: Date[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onPresenceChange: (type: PresenceType, day: Date) => void;
  getPresenceType: (date: Date) => PresenceType | undefined;
  getUserCount: (date: Date, type: PresenceType) => number;
  getUserNames: (date: Date, type: PresenceType) => string[];
}

export function WeekGrid({
  days,
  selectedDate,
  onDateSelect,
  onPresenceChange,
  getPresenceType,
  getUserCount,
  getUserNames,
}: WeekGridProps) {
  const handleCellClick = (type: PresenceType, day: Date) => {
    onDateSelect(day);
    onPresenceChange(type, day);
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1200px]">
        <table className="w-full border-collapse table-fixed">
          <thead>
            <tr>
              <th className="p-4 text-left font-medium text-gray-500 w-1/12"></th>
              {days.map((day) => (
                <th
                  key={day.toISOString()}
                  className={cn(
                    "p-4 text-center font-medium w-1/6 sm:w-auto",
                    formatDate(selectedDate) === formatDate(day) && "text-white bg-primary"
                  )}
                  onClick={() => onDateSelect(day)}
                >
                  <div>{format(day, 'EEE')}</div>
                  <div className={cn("text-sm text-gray-500", formatDate(selectedDate) === formatDate(day) && "text-white")}>{format(day, 'MMM d')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(['office', 'remote', 'client', 'school', 'away'] as PresenceType[]).map((type) => (
              <tr key={type} className="border-t">
                <td className="p-4 w-1/12">
                  <div className="flex gap-2 items-center font-medium capitalize">
                    {type === 'office' && <Building2 className="h-4 w-4" />}
                    {type === 'remote' && <Home className="h-4 w-4" />}
                    {type === 'client' && <Briefcase className="h-4 w-4" />}
                    {type === 'school' && <GraduationCap className="h-4 w-4" />}
                    {type === 'away' && <DoorOpen className="h-4 w-4" />}
                    <span className="hidden sm:inline">{type}</span>
                  </div>
                </td>
                {days.map((day) => {
                  const isSelected = getPresenceType(day) === type;
                  const userCount = getUserCount(day, type);
                  const userNames = getUserNames(day, type);
                  
                  return (
                    <td
                      key={`${day.toISOString()}-${type}`}
                      className={cn(
                        "p-4 border-l relative w-1/6 sm:w-1/3",
                        isSelected && "bg-primary/30",
                        "group hover:bg-primary transition-colors"
                      )}
                    >
                      <div className="min-h-[80px] flex flex-col items-center justify-center gap-1 overflow-y-auto max-h-24 px-2">
                        <div className="text-sm">
                          {userNames.map((name, index) => (
                            <React.Fragment key={index}>
                              {index === 0 && userNames.length > 5 && (
                                <span className="block ">
                                  <br />
                                </span>
                              )}
                              {name}
                              <br />
                            </React.Fragment>
                          ))}
                          {userCount > userNames.length && ` +${userCount - userNames.length}`}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 m-auto h-8 w-8"
                          onClick={() => handleCellClick(type, day)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatDate(date: Date) {
  return format(date, 'yyyy-MM-dd');
}