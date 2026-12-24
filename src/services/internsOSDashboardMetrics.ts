import { InternTask } from '../types';

export const summarizeTaskRatings = (tasks: Pick<InternTask, 'score'>[]) => {
  const ratings = tasks
    .map(task => task.score)
    .filter((rating): rating is number => typeof rating === 'number' && Number.isFinite(rating));

  return {
    total: ratings.length,
    average: ratings.length ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length : null
  };
};
