import { FALLBACK_MODELS } from '../constants.js';

export function toMarkdown(run, modelsById) {
  const answers = run.results.map((result) => `## ${modelsById[result.modelId]?.name ?? result.modelId} (${result.status})\n\n${result.text ?? result.error?.message ?? 'No response'}`).join('\n\n');
  const reviews = run.reviews.map((review) => `### ${modelsById[review.reviewerModel]?.name ?? review.reviewerModel} → ${modelsById[review.targetModel]?.name ?? review.targetModel}: ${review.status}\n\n${review.review?.assessment ?? review.error?.message ?? 'No review'}`).join('\n\n');
  return `# DualMind AI debate\n\n## Question\n\n${run.prompt}\n\n## Final answer\n\n${run.synthesis?.text ?? run.synthesis?.error?.message ?? 'No synthesis'}\n\n## Model answers\n\n${answers}\n\n## Peer reviews\n\n${reviews || 'Not available (single-model response).'}\n`;
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadMarkdown(filename, text) {
  downloadText(filename, text);
}
