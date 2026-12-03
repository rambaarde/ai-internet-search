# Changelog

## [0.15.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.14.0...ai-internet-search-v0.15.0) (2026-12-03)


### Features

* opt-in sharp-search provider and 403 fetch fallback ([84da40a](https://github.com/rambaarde/ai-internet-search/commit/84da40a97547c98d7bd0ab64670883f7abcb0d68))
* **search:** opt-in sharp-search provider and 403 fetch fallback ([3b24136](https://github.com/rambaarde/ai-internet-search/commit/3b24136bb47092e6c87ce4f71d2f877b3cfde686))

## [0.14.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.13.0...ai-internet-search-v0.14.0) (2026-11-28)


### Features

* flag prompt injection in fetched page text ([ffc5bde](https://github.com/rambaarde/ai-internet-search/commit/ffc5bdec026efcb213554b71aab03e15566b6a12))

## [0.13.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.12.0...ai-internet-search-v0.13.0) (2026-11-18)


### Features

* **assess:** do not count copied pages as corroboration ([2244a78](https://github.com/rambaarde/ai-internet-search/commit/2244a78f322aeaad9b25688d3900ffcdc0fa67c1))

## [0.12.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.11.0...ai-internet-search-v0.12.0) (2026-11-16)


### Features

* **search:** run every configured keyed engine in parallel ([8e1a2e3](https://github.com/rambaarde/ai-internet-search/commit/8e1a2e3e001b8c40bd99f999f5beda4b32c314aa))


### Bug Fixes

* **sources:** rank the subject's own site above unrelated GitHub pages ([73beb21](https://github.com/rambaarde/ai-internet-search/commit/73beb218b9e64b894f6ebabe781169da6693da76))

## [0.11.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.10.0...ai-internet-search-v0.11.0) (2026-11-16)


### Features

* **search:** add keyless You.com general-web search ([d3c50d4](https://github.com/rambaarde/ai-internet-search/commit/d3c50d492ea639a46330e18d1a2c2c9fe140906a))
* **skill:** ship the agent skill for every harness ([abc18e6](https://github.com/rambaarde/ai-internet-search/commit/abc18e6d0461688aa68b21c5bc317f8be1fe2989))

## [0.10.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.9.0...ai-internet-search-v0.10.0) (2026-10-27)


### Features

* **report:** set the HTML report as an operations-handbook page ([c5ddfa3](https://github.com/rambaarde/ai-internet-search/commit/c5ddfa38349d38635c52ea0c2c9304060e143f15))

## [0.9.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.8.1...ai-internet-search-v0.9.0) (2026-10-16)


### Features

* **news:** add a keyless recent-news provider from outlet feeds ([691a772](https://github.com/rambaarde/ai-internet-search/commit/691a772f9cd420ef7de098328b20cffe3a1c01d0))


### Bug Fixes

* **assess:** count read titles as coverage and keep query order ([2ad8562](https://github.com/rambaarde/ai-internet-search/commit/2ad8562b4c5b07e3a446c45b46432b1c6137a5fe))
* **search:** keep short numbers and match terms at word starts ([bd61f5e](https://github.com/rambaarde/ai-internet-search/commit/bd61f5e2b20485a723f8086c3320371bca1bfb8f))

## [0.8.1](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.8.0...ai-internet-search-v0.8.1) (2026-10-15)


### Bug Fixes

* **decisions:** weight query kinds by rank so ties keep the citation index ([42ad01d](https://github.com/rambaarde/ai-internet-search/commit/42ad01d8c06f737b81f065a160eff4c52284eeb8))

## [0.8.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.7.2...ai-internet-search-v0.8.0) (2026-10-13)


### Features

* **sources:** rank preprints below peer review and retracted papers last ([663d090](https://github.com/rambaarde/ai-internet-search/commit/663d0907046e681077b88b3014a86ccddcecd565))

## [0.7.2](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.7.1...ai-internet-search-v0.7.2) (2026-10-02)


### Bug Fixes

* **assess:** count corroboration only among authoritative hosts ([6d6fc78](https://github.com/rambaarde/ai-internet-search/commit/6d6fc780003e38d17ec99f4f6202b393e34fd470))
* **decisions:** replace invented probabilities with measured evidence checks ([b9ee33f](https://github.com/rambaarde/ai-internet-search/commit/b9ee33f507eb4114b0fca89c7fdda361a90c42a2))
* **extract:** read only the &lt;main&gt; content when a page has it ([8b05d00](https://github.com/rambaarde/ai-internet-search/commit/8b05d00dbabb6ad0c2e6d535f55581e349101175))
* **search:** report a timed-out provider as failed and do not re-ask it ([97de662](https://github.com/rambaarde/ai-internet-search/commit/97de662b1a298e6a1e78a1764f3da2ce45bfb089))

## [0.7.1](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.7.0...ai-internet-search-v0.7.1) (2026-09-26)


### Bug Fixes

* do not suggest a next query that repeats the question ([b55d188](https://github.com/rambaarde/ai-internet-search/commit/b55d1888ff4b6a1300af2d3f324e71632a21f816))

## [0.7.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.6.1...ai-internet-search-v0.7.0) (2026-09-25)


### Features

* widen empty queries, add --claims and next_queries, tier vendor self-reports ([d951008](https://github.com/rambaarde/ai-internet-search/commit/d951008220b68c587c2a26d688382b0f030b3f5e))


## [0.6.1](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.6.0...ai-internet-search-v0.6.1) (2026-09-21)


### Bug Fixes

* **search:** tighten evidence reliability gates ([22eb40e](https://github.com/rambaarde/ai-internet-search/commit/22eb40e1f1aed2a88de64d4a2376f07725f8b132))
* **search:** tighten evidence reliability gates ([4ad40c7](https://github.com/rambaarde/ai-internet-search/commit/4ad40c7ffa1b87278da5eb0bbf974700c464f84c))

## [0.6.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.5.1...ai-internet-search-v0.6.0) (2026-09-21)


### Features

* **search:** fingerprint fetched source content ([e4c5724](https://github.com/rambaarde/ai-internet-search/commit/e4c5724726d0051afd66eca9fe41bdc99c90b884))
* **search:** fingerprint fetched source content ([1b775c4](https://github.com/rambaarde/ai-internet-search/commit/1b775c4947c6ca9635023e13a063c73b057b205d))

## [0.5.1](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.5.0...ai-internet-search-v0.5.1) (2026-09-21)


### Bug Fixes

* **search:** research explicit URLs directly ([6dff4af](https://github.com/rambaarde/ai-internet-search/commit/6dff4af1004c774310f2ffc9f97b4b781f12b3bc))

## [0.5.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.4.0...ai-internet-search-v0.5.0) (2026-09-20)


### Features

* add Jev-inspired decision routing ([4c696bd](https://github.com/rambaarde/ai-internet-search/commit/4c696bd5391cd728992deddf82c1995bf97819e2))
* **decisions:** add confidence-guided research routing ([fe5b1d4](https://github.com/rambaarde/ai-internet-search/commit/fe5b1d46b03105dd7438daaff5bcbe9eda9463f0))
* **extract:** score a claim on self-containment and on definition form ([cbe382a](https://github.com/rambaarde/ai-internet-search/commit/cbe382a493cbce2d8be7304c8129d98a86d49f60))
* **extract:** score claims on self-containment and report client-rendered pages as unread ([515c38c](https://github.com/rambaarde/ai-internet-search/commit/515c38c6cd6475879e7e78f8285d0451d6736de1))
* **extract:** score claims on self-containment and report client-rendered pages as unread ([216a399](https://github.com/rambaarde/ai-internet-search/commit/216a3996b0e00b5f407d151620497c7fd0b78d03))
* free-forever web search — keyless Marginalia + Google Programmable Search ([68f30b7](https://github.com/rambaarde/ai-internet-search/commit/68f30b7b7482a8627d8919f41b925ac0e71d78a5))
* free-forever web search — keyless Marginalia + Google Programmable Search ([ea8b59f](https://github.com/rambaarde/ai-internet-search/commit/ea8b59f4ff20570799b518f9f8f513fa85d3c7b8))
* free-forever web search providers (Marginalia + Google Programmable Search) ([99f25ec](https://github.com/rambaarde/ai-internet-search/commit/99f25ec26f5a59430927c7a2b9131f3cbdf8b2bc))
* Google-style query directives with a lenient post-filter ([f186d36](https://github.com/rambaarde/ai-internet-search/commit/f186d367404eb5a01a6bca588f2b043fca06994f))
* Google-style query directives with a lenient post-filter ([32d639e](https://github.com/rambaarde/ai-internet-search/commit/32d639e719ce9fc04ae3937568e5fad63cc973d0))
* Google-style query directives with a lenient post-filter ([074ee79](https://github.com/rambaarde/ai-internet-search/commit/074ee796b56199ae49b1b1939f6bb9cbe5f8b995))
* optional headless-browser render (--render) ([51c15e2](https://github.com/rambaarde/ai-internet-search/commit/51c15e267f1713563861541d19b2b5eeb749821f))
* optional headless-browser render (--render) for pages fetch cannot read ([449810e](https://github.com/rambaarde/ai-internet-search/commit/449810eba9d8a3eb29c1109638729369cae8fd40))
* optional headless-browser render for pages fetch cannot read (--render) ([9872a3e](https://github.com/rambaarde/ai-internet-search/commit/9872a3e384fa8332a9e4d447a062c88f905f9d5b))
* optional keyed web-search providers (general-web recall) ([e4e833e](https://github.com/rambaarde/ai-internet-search/commit/e4e833ed22a992562901eb842cec56d90d34157b))
* optional keyed web-search providers (general-web recall) ([14a5d21](https://github.com/rambaarde/ai-internet-search/commit/14a5d21c05982d683be9dc2fe44ab651dfd821a8))
* optional keyed web-search providers for general-web recall ([cc73843](https://github.com/rambaarde/ai-internet-search/commit/cc73843d54f10eae3d4cd983eff633f7afae6504))
* **render:** read pages through the user's running Chrome with --browser ([65a4f9e](https://github.com/rambaarde/ai-internet-search/commit/65a4f9eba3178c2b9f5a426f4282c948bc19a346))
* **render:** read pages through the user's running Chrome with --browser ([5ba1227](https://github.com/rambaarde/ai-internet-search/commit/5ba1227b872d4852a736f43cc0adf38cfcb4b816))
* **render:** read pages through the user's running Chrome with --browser ([e6fba85](https://github.com/rambaarde/ai-internet-search/commit/e6fba85ffde5d7a17a43934c91564b07f446abd4))
* **search:** add GitHub issues and Stack Overflow as key-free providers ([60cd4f8](https://github.com/rambaarde/ai-internet-search/commit/60cd4f802b52039d7599e207b2e6b979483e64da))
* **search:** add GitHub issues and Stack Overflow as key-free providers ([9b7a2e3](https://github.com/rambaarde/ai-internet-search/commit/9b7a2e33c3a768c29fb7a8800730215b7bd17bba))
* **search:** add GitHub issues and Stack Overflow as key-free providers ([8599f70](https://github.com/rambaarde/ai-internet-search/commit/8599f70e135e57e1c85c9763db3cb672bdb0aca8))


### Bug Fixes

* **extract:** report a client-rendered page as unread, not as silent ([4666025](https://github.com/rambaarde/ai-internet-search/commit/4666025398bb636d47fe7bb28cc19197c71fbb42))
* **render:** wait for the real page behind a bot check in --browser ([22c118e](https://github.com/rambaarde/ai-internet-search/commit/22c118e21218a7069997b09cc812674fa26d5046))
* **render:** wait for the real page behind a bot check in --browser ([be85853](https://github.com/rambaarde/ai-internet-search/commit/be85853f89eb617d1131703725bb8b2718b6bbc8))
* **render:** wait for the real page behind a bot check in --browser ([be211b0](https://github.com/rambaarde/ai-internet-search/commit/be211b004d5829a54360b9e1b2ba6533623b91c6))
* **search:** stop hiding the citation index from comparison questions ([4b5a9d1](https://github.com/rambaarde/ai-internet-search/commit/4b5a9d11ee19cc085de885b284e4b169424db9fa))
* **search:** stop hiding the citation index from comparison questions ([e810f51](https://github.com/rambaarde/ai-internet-search/commit/e810f51701a30f852b92f0c9cdc23225bde8bd9b))
* **search:** stop hiding the citation index from comparison questions ([a5db274](https://github.com/rambaarde/ai-internet-search/commit/a5db274606f04ab1854f81816e3dd04015558cfb))

## [0.4.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.3.1...ai-internet-search-v0.4.0) (2026-09-03)


### Features

* find sources in the language the question was asked in ([47186b7](https://github.com/rambaarde/ai-internet-search/commit/47186b746a4a2c756eafacb2916ddfbbd30057cb))
* multilingual source discovery, and a report built for scanning ([59a9594](https://github.com/rambaarde/ai-internet-search/commit/59a95944578e14ba6b6d4b9e7640bb0857680696))
* **report:** set the report as a paper, and show its own evidence ([9e7cd5b](https://github.com/rambaarde/ai-internet-search/commit/9e7cd5b3e0990b057050bec7dd6bc0f97a1d3ebf))
* **report:** summary as labeled fields, bottom line first ([304cdf3](https://github.com/rambaarde/ai-internet-search/commit/304cdf307edc2ee3dc89d44205c1222e0b0ee60d))

## [0.3.1](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.3.0...ai-internet-search-v0.3.1) (2026-09-03)


### Bug Fixes

* --report "&lt;question&gt;" was swallowing the whole question as a path ([6250013](https://github.com/rambaarde/ai-internet-search/commit/62500137e85601489bb78b6d4f8a9938cd3bb52a))
* --report path parsing, plus a filesystem test sandbox ([faf4c74](https://github.com/rambaarde/ai-internet-search/commit/faf4c741348ff428cef91bd8f68d5775be60a3d9))

## [0.3.0](https://github.com/rambaarde/ai-internet-search/compare/ai-internet-search-v0.2.0...ai-internet-search-v0.3.0) (2026-09-03)


### Features

* auto-publish to npm, README restructured around problem/research/solution ([95a5e1b](https://github.com/rambaarde/ai-internet-search/commit/95a5e1b3cf5812b868208b683ac2e7c83ccc5c71))
* find the figures, and write a report a human can read ([240a974](https://github.com/rambaarde/ai-internet-search/commit/240a97486a30a7240fe8bb2b50c0693d88cd5271))
* internet research for agents that ranks sources instead of counting them ([e269891](https://github.com/rambaarde/ai-internet-search/commit/e269891b4aa1cf951ccbab0515a2c6b076c6c72b))
* **mcp:** serve over http for clients that connect by url ([5b879ea](https://github.com/rambaarde/ai-internet-search/commit/5b879ea6cfd306ad24e35eca07c717daa81381c9))
* read the sources, find the conflicts, grade the certainty ([c619681](https://github.com/rambaarde/ai-internet-search/commit/c6196811b2c9292fdb54d30eca21acb07b891689))


### Bug Fixes

* ground orphaned claims and stem plurals in conflict detection ([e8287d5](https://github.com/rambaarde/ai-internet-search/commit/e8287d58c941f995b97e87d610d3995d833de27c))
* mermaid diagram GitHub couldn't lay out ([c13bc3a](https://github.com/rambaarde/ai-internet-search/commit/c13bc3a9bc2e1f8a5256d40417e23f09530611ef))
