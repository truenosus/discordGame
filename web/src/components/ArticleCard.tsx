'use client';

interface ArticleCardProps {
  content: string;
  source?: string;
  date?: string; // Add date prop
  onClick?: () => void; // Make onClick optional as it's not always used for guessing
  isSelected?: boolean;
}

export default function ArticleCard({ content, source, date, onClick, isSelected }: ArticleCardProps) {
  return (
    <div 
      // Removed onClick and isSelected from the div directly, as the new game flow handles guesses with separate buttons.
      // The div itself should just display the article/question content.
      className={`
        p-6 border-2 rounded-lg transition-all duration-300
        ${isSelected ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-foreground/20'}
        flex flex-col gap-4 max-w-md shadow-lg
      `}
    >
      <div className="flex-1 overflow-y-auto mb-4"> // Added margin-bottom
        {date && <p className="text-sm opacity-70 mb-2">{date}</p>} // Display date
        <p className="text-lg leading-relaxed font-era">
          {content}
        </p>
      </div>
      {source && (
        <div className="text-sm opacity-60 italic border-t pt-2 border-foreground/10">
          Source: {source}
        </div>
      )}
    </div>
  );
}
