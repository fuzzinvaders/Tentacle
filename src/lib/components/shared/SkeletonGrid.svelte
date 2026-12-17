<script lang="ts">
	/** Cartes fantômes affichées pendant un chargement, à la place d'un texte « Chargement… » :
	 * la page garde sa forme et ne saute pas quand les pochettes arrivent. */
	let { count = 6 }: { count?: number } = $props();
</script>

<ul class="sk" aria-busy="true" aria-label="Chargement">
	{#each Array(count) as _, i (i)}
		<li class="sk__card">
			<div class="sk__art"></div>
			<div class="sk__line"></div>
			<div class="sk__line sk__line--short"></div>
		</li>
	{/each}
</ul>

<style>
	.sk {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
		gap: 0.9rem;
	}
	.sk__card {
		background: var(--plum-deep);
		border: var(--border-w, 3px) solid var(--bezel);
		padding: 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.sk__art,
	.sk__line {
		background: var(--metal-dark);
		animation: sk-pulse 1.2s ease-in-out infinite;
	}
	.sk__art {
		aspect-ratio: 1 / 1;
	}
	.sk__line {
		height: 0.7rem;
	}
	.sk__line--short {
		width: 60%;
	}
	@keyframes sk-pulse {
		50% {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sk__art,
		.sk__line {
			animation: none;
		}
	}
	@media (max-width: 600px) {
		.sk {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.6rem;
		}
	}
</style>
