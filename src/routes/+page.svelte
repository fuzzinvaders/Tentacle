<script lang="ts">
	import { ui } from '$lib/stores/ui.svelte';
	import PodcastsPanel from '$lib/components/podcasts/PodcastsPanel.svelte';
	import RadiosPanel from '$lib/components/radios/RadiosPanel.svelte';
	import ConfigPanel from '$lib/components/config/ConfigPanel.svelte';
	import LibraryPanel from '$lib/components/library/LibraryPanel.svelte';
	import HomePanel from '$lib/components/home/HomePanel.svelte';
</script>

<!-- L'onglet actif de la navigation indique déjà l'espace courant : plus de « ESPACE X »,
     de gros titre ni de phrase d'introduction qui répétaient la même chose en mangeant de la
     hauteur. Le titre reste dans l'arbre d'accessibilité (lecteurs d'écran, repère de navigation). -->
{#if ui.activeSpace === 'home'}
	<section>
		<h2 class="visually-hidden">Accueil</h2>
		<HomePanel />
	</section>
{:else if ui.activeSpace === 'library'}
	<section>
		<h2 class="visually-hidden">Bibliothèque</h2>
		<LibraryPanel />
	</section>
{:else if ui.activeSpace === 'radios'}
	<section>
		<h2 class="visually-hidden">Radios</h2>
		<RadiosPanel />
	</section>
{:else if ui.activeSpace === 'podcasts'}
	<section>
		<h2 class="visually-hidden">Podcasts</h2>
		<PodcastsPanel />
	</section>
{:else}
	<section>
		<h2 class="visually-hidden">Configuration</h2>
		<ConfigPanel />
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	@media (max-width: 600px) {
		section {
			gap: 0.35rem;
		}
	}
</style>
