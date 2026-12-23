import React from 'react';
import { Target, Users, BookOpen } from 'lucide-react';
import { LeagueItem } from '../../types';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export const LeagueCard: React.FC<{ league: LeagueItem }> = ({ league }) => {
  const levelVariant = league.level === 'Beginner' ? 'teal' : league.level === 'Intermediate' ? 'blue' : 'purple';

  return (
    <Card className="flex flex-col justify-between h-full group hover:border-teal-500/50">
      <div>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={levelVariant}>{league.level}</Badge>
          <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
            <Users className="w-3.5 h-3.5 text-gray-500" />
            <span>{league.enrolled}</span>
          </span>
        </div>

        <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors line-clamp-1">
          {league.title}
        </h3>
        <p className="text-xs text-gray-400 mt-1 font-medium">{league.author}</p>

        <p className="text-xs text-gray-300 mt-3 line-clamp-2 leading-relaxed">
          {league.description}
        </p>

        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-800 text-xs text-gray-300">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>{league.missions} Missions</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-orange-400" />
            <span>{league.quests} Quests</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3">
        <Button variant="outline-teal" size="sm" fullWidth>
          Explore League
        </Button>
      </div>
    </Card>
  );
};
