import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface FeedbackFormProps {
  orderId: string;
  onSubmitted?: () => void;
}

export default function FeedbackForm({ orderId, onSubmitted }: FeedbackFormProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user || rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from('feedback').insert({
      order_id: orderId,
      user_id: user.id,
      rating,
      comment: comment.trim() || null,
    });
    if (error) {
      toast.error('Failed to submit feedback');
    } else {
      toast.success('Thank you for your feedback!');
      setSubmitted(true);
      onSubmitted?.();
    }
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-card rounded-2xl p-6 border border-border text-center">
        <MessageSquare className="w-10 h-10 text-primary mx-auto mb-3" />
        <p className="text-foreground font-bold">Thanks for your feedback!</p>
        <p className="text-muted-foreground text-sm mt-1">Your rating helps us improve</p>
      </motion.div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <h3 className="font-bold text-foreground mb-1">How was your order?</h3>
      <p className="text-muted-foreground text-sm mb-4">Rate your experience</p>

      <div className="flex gap-2 mb-4">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            onClick={() => setRating(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 transition-colors ${
                star <= (hoveredRating || rating)
                  ? 'text-primary fill-primary'
                  : 'text-muted-foreground'
              }`}
            />
          </button>
        ))}
      </div>

      <Textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder="Tell us more (optional)..."
        className="bg-muted border-border text-foreground mb-4 min-h-[80px]"
        maxLength={500}
      />

      <Button
        onClick={handleSubmit}
        disabled={submitting || rating === 0}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
      >
        <Send className="w-4 h-4 mr-2" />
        {submitting ? 'Submitting...' : 'Submit Feedback'}
      </Button>
    </div>
  );
}
