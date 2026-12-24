import React from 'react';
import { Trophy, Calendar, Users, Globe } from 'lucide-react';
import { CompetitionItem } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export const CompetitionCard: React.FC<{ item: CompetitionItem }> = ({ item }) => {
  const statusVariant = item.status === 'Live' ? 'green' : item.status === 'Ongoing' ? 'blue' : 'gray';

  return (
    <Card className="flex flex-col justify-between h-full group">
      <div>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={statusVariant}>{item.status}</Badge>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-gray-500" />
            <span>{item.mode}</span>
          </span>
        </div>

        <h3 className="text-base font-bold text-white group-hover:text-purple-400 transition-colors line-clamp-2">
          {item.title}
        </h3>
        <p className="text-xs text-gray-400 mt-1 font-medium">{item.host}</p>

        {item.prize && (
          <div className="mt-3 py-1.5 px-2.5 rounded-lg bg-purple-950/40 border border-purple-800/40 text-xs text-purple-300 font-semibold flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-purple-400" />
            <span>{item.prize}</span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-gray-500" />
            <span>{item.date}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-gray-500" />
            <span>{item.registered}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-gray-800">
        <Button
          variant={item.status === 'Expired' ? 'dark' : 'primary-blue'}
          size="sm"
          fullWidth
          disabled={item.status === 'Expired'}
        >
          {item.status === 'Expired' ? 'Registration Closed' : 'View Details & Register'}
        </Button>
      </div>
    </Card>
  );
};
