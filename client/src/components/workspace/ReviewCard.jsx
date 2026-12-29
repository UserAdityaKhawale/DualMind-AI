import React from 'react';
import ShineBorder from '../../ShineBorder.jsx';
import { StatusPill } from '../ui/Badge.jsx';
import { UsageMetrics } from './ResponseCard.jsx';

export default function ReviewCard({ review, modelsById }) {
  const reviewer = modelsById[review.reviewerModel]?.name ?? review.reviewerModel;
  const target = modelsById[review.targetModel]?.name ?? review.targetModel;
  return <ShineBorder as="article" className="review-card">
    <div className="response-header"><h4>{reviewer} reviews {target}</h4><StatusPill status={review.status} kind="review" error={review.error} role="status"/></div>
    {review.review && <>
      <p className="response-text" style={{ marginTop: '.6rem' }}>{review.review.assessment}</p>
      <div className="review-detail-grid">
        {[['Strengths', review.review.strengths], ['Potential concerns', review.review.potentialConcerns], ['Missing information', review.review.missingInformation], ['Corrections', review.review.corrections]].map(([label, values]) => values?.length ? <div key={label}><h5>{label}</h5><ul>{values.map((text, index) => <li key={`${label}-${index}`}>{text}</li>)}</ul></div> : null)}
      </div>
      <p className="compat-note">Confidence: {review.review.confidence}. {review.review.uncertainty}</p>
    </>}
    {review.error && <p className="error-note">{review.error.message}</p>}
    <UsageMetrics usage={review.usage}/>
  </ShineBorder>;
}
