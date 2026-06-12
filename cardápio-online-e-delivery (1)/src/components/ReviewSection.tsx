/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Star, MessageSquarePlus, MessageSquare, ShieldAlert } from "lucide-react";
import { Review } from "../types";

interface ReviewSectionProps {
  reviews: Review[];
  onAddReview: (review: { userName: string; rating: number; comment: string }) => Promise<void>;
}

export function ReviewSection({ reviews, onAddReview }: ReviewSectionProps) {
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate Average Rating
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "5.0";

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      alert("Por favor, digite seu nome.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onAddReview({ userName, rating, comment });
      // Reset form on success
      setUserName("");
      setRating(5);
      setComment("");
      setShowReviewForm(false);
    } catch (err) {
      alert("Falha ao registrar avaliação.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-8 px-4 max-w-5xl mx-auto border-t border-zinc-100 dark:border-zinc-900 text-zinc-800 dark:text-zinc-200" id="reviews-section">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8" id="reviews-header-layout">
        
        {/* Statistics Badge Summary */}
        <div className="flex items-center gap-4 text-center md:text-left" id="reviews-stats-card">
          <div className="bg-amber-500/10 dark:bg-amber-500/5 p-5 rounded-2xl flex flex-col items-center justify-center border border-amber-500/10 min-w-[100px]" id="avg-rating-badge">
            <span className="text-4xl font-extrabold text-amber-500 font-mono tracking-tight">{avgRating}</span>
            <div className="flex items-center gap-0.5 mt-1" id="stars-row">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 fill-current ${
                    s <= Math.round(Number(avgRating)) ? "text-amber-500" : "text-zinc-300 dark:text-zinc-700"
                  }`}
                />
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-extrabold text-xl font-sans tracking-tight text-zinc-950 dark:text-zinc-100">
              Avaliações de Clientes
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium font-sans mt-0.5">
              Baseado em {reviews.length} depoimentos de clientes reais de nosso estúdio e salão de beleza.
            </p>
          </div>
        </div>

        {/* Form trigger toggler */}
        <button
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="bg-zinc-950 hover:bg-zinc-850 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-white font-bold py-3 px-5 rounded-xl text-xs flex items-center gap-2 transition cursor-pointer shrink-0"
          id="toggle-review-form-btn"
        >
          <MessageSquarePlus className="w-4 h-4" />
          {showReviewForm ? "Ocultar Formulário" : "Avaliar Estúdio"}
        </button>
      </div>

      {/* RENDER FORM */}
      {showReviewForm && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-stone-50 dark:bg-zinc-900/40 border border-zinc-150 dark:border-zinc-850 p-5 rounded-2xl max-w-lg mb-8 mx-auto space-y-4 animate-in fade-in slide-in-from-top-4 duration-300 text-xs"
          id="review-form-panel"
        >
          <h4 className="font-black text-sm tracking-tight text-zinc-950 dark:text-zinc-50 text-center uppercase tracking-wider mb-2">
            Deixe sua Avaliação
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-zinc-600 dark:text-zinc-400 mb-1.5">Seu Nome *</label>
              <input
                type="text"
                required
                placeholder="Ex: Carlos Oliveira"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white text-xs"
                id="review-name"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-600 dark:text-zinc-400 mb-1.5">Sua Nota *</label>
              <div className="flex items-center gap-1.5 py-1.5" id="rating-stars-interactive">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition cursor-pointer"
                    id={`star-touch-${star}`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? "text-amber-400 fill-amber-400"
                          : "text-zinc-300 dark:text-zinc-700"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-zinc-600 dark:text-zinc-400 mb-1.5">Escreva seu comentário</label>
            <textarea
              required
              placeholder="Ex: O lanche veio perfeito e no capricho! Fritas crocantes e entrega antes do prazo previsto."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white text-xs h-20"
              id="review-comment"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 text-black font-extrabold py-3 px-4 rounded-xl text-center text-xs transition disabled:opacity-50 cursor-pointer shadow-lg shadow-amber-500/10 uppercase tracking-wider"
            id="submit-review-action"
          >
            {isSubmitting ? "Enviando avaliação..." : "Enviar Comentário"}
          </button>
        </form>
      )}

      {/* REVIEWS GRID LIST */}
      {reviews.length === 0 ? (
        <div className="text-center py-10 text-zinc-400" id="no-reviews-fallback">
          <MessageSquare className="w-10 h-10 mx-auto opacity-40 mb-2" />
          <p>Nenhuma avaliação postada ainda. Seja o primeiro!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="reviews-grid">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-150/80 dark:border-zinc-850 p-4 rounded-2xl flex flex-col justify-between shadow-xs text-xs font-sans hover:shadow-md transition duration-200"
              id={`review-card-${rev.id}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight block">
                    {rev.userName}
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
                    {rev.date}
                  </span>
                </div>
                <div className="flex items-center gap-0.5 mb-2.5" id={`review-stars-${rev.id}`}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 fill-current ${
                        s <= rev.rating ? "text-amber-400" : "text-zinc-200 dark:text-zinc-800"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-zinc-650 dark:text-zinc-4 font-normal text-xs leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
