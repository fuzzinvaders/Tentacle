<script lang="ts">
	import {
		LICENCE_URL,
		LICENCE_LABEL,
		FREE_LABEL,
		DONATION_LABEL,
		SUPPORT_LABEL,
		supportEnabled,
		kofiUrl
	} from '$lib/support';

	const appVersion = __APP_VERSION__;
	const appCommit = __APP_COMMIT__;
	const appBuildDate = __APP_BUILD_DATE__;
</script>

<!-- Version, licence, gratuité et soutien : déplacés ici (fin de Configuration) pour ne plus
     occuper le bas de chaque écran. Le lien ne dépend d'aucun script tiers. -->
<p class="app-version" title={`Tentacle v${appVersion} — commit ${appCommit} — build du ${appBuildDate}`}>
	<span>v{appVersion} · {appCommit} · {appBuildDate}</span>
	<span class="sep">·</span>
	<a href={LICENCE_URL} target="_blank" rel="noopener noreferrer">{LICENCE_LABEL}</a>
	<span class="sep">·</span>
	<span>{FREE_LABEL} {DONATION_LABEL}</span>
	{#if supportEnabled}
		<span class="sep">·</span>
		<a href={kofiUrl()} target="_blank" rel="noopener noreferrer">{SUPPORT_LABEL}</a>
	{/if}
</p>

<style>
	.app-version {
		margin: 0;
		padding-top: 0.5rem;
		font-size: 0.6rem;
		letter-spacing: 0.08em;
		color: var(--metal-mid);
		font-variant-numeric: tabular-nums;
		user-select: text;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0 0.35rem;
	}
	.app-version a {
		color: var(--metal-mid);
		text-decoration: underline;
	}
	.app-version a:hover {
		color: var(--gold-bright);
	}
	.app-version .sep {
		opacity: 0.55;
	}
</style>
