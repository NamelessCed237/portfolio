# L'IA va-t-elle me remplacer ? Ce que disent vraiment les chiffres (et comment un dev peut en profiter)

*Brouillon – premier article. Les chiffres sont tous sourcés en bas de page. Remplace les passages entre [crochets] par ton vécu.*

## Pourquoi j'écris cet article

Depuis 2023, je lis tout et son contraire : « l'IA va tuer le métier de développeur » d'un côté, « ce n'est qu'un gadget » de l'autre. Je suis développeur, donc la question me concerne directement. En 2024, je me rappelle que l'IA m'aidait surtout à trouver les bugs dans mon code : je copiais l'erreur, et on me proposait des solutions possibles, un peu comme sur Stack Overflow. Puis sont arrivés les agents IA, et ils ont changé la donne.

J'ai donc cherché les études sérieuses plutôt que les titres choc. Voici ce que j'en retiens.

## 1. Une évolution très rapide

- **Avant 2022** : l'IA, c'était surtout de la prédiction (recommandations, reconnaissance d'images).
- **Novembre 2022** : ChatGPT rend l'IA générative accessible à tout le monde.
- **2022 → aujourd'hui** : l'IA passe de l'autocomplétion de code (GitHub Copilot) à des **agents** capables de lire un projet entier, modifier plusieurs fichiers et lancer des tests.

Ce qui change, ce n'est pas seulement la puissance : c'est que l'IA touche pour la première fois le **travail intellectuel** (écrire, coder, analyser, traduire), pas seulement le travail manuel répétitif.

## 2. Les enjeux

- **Économique** : Goldman Sachs estime que l'IA générative pourrait faire monter le PIB mondial d'environ 7 % à terme [1].
- **Emploi** : le FMI estime qu'environ 40 % des emplois dans le monde sont *exposés* à l'IA, et environ 60 % dans les pays avancés [2].
- **Inégalités** : le FMI prévient que, dans la plupart des scénarios, l'IA risque d'aggraver les inégalités [2].
- **Compétences** : le Forum économique mondial estime qu'une grande part des compétences devra évoluer d'ici 2030 [3].

⚠️ **Précision importante** : « exposé » ne veut pas dire « supprimé ». Un métier exposé peut être *transformé* ou *augmenté*. C'est l'erreur n°1 dans les articles alarmistes.

## 3. Quels métiers sont le plus menacés ?

**Le bilan global (WEF, 2025)** : d'ici 2030, 170 millions d'emplois créés et 92 millions supprimés, soit un solde net d'environ +78 millions. Mais le brassage est énorme : environ 22 % des emplois sont bouleversés [3].

**Les métiers en déclin cités** : employés postaux, secrétaires de direction, employés de paie/comptabilité de base, graphistes, secrétaires juridiques [3].

**Les tâches les plus automatisables** (Goldman Sachs, marché US) : administration/bureautique (~46 % des tâches), juridique (~44 %), contre ~6 % seulement dans la construction [1]. Mais la banque précise que la plupart des métiers seront plutôt *complétés* que remplacés.

**Les métiers qui montent** : spécialistes IA/machine learning, big data, ingénieurs fintech [3].

### Et les développeurs ?

Soyons honnêtes : la situation est nuancée.

- **L'IA code vraiment plus vite sur des tâches bien définies.** Une expérience contrôlée de GitHub/Microsoft (95 développeurs) a mesuré une tâche réalisée environ **55 % plus vite** avec Copilot [4]. À noter : tâche simple, petit échantillon, 2022.
- **Mais ce n'est pas magique.** Une étude randomisée de METR (2025) sur 16 développeurs expérimentés, dans leurs propres gros projets, a trouvé qu'ils étaient **19 % plus lents** avec l'IA, tout en *croyant* être plus rapides [5]. METR précise que c'est un cliché d'un contexte précis (début 2025) et a depuis nuancé la portée de ce résultat [5].
- **Le vrai signal d'alerte concerne les débutants.** L'étude « Canaries in the Coal Mine » de Stanford montre que les 22-25 ans dans les métiers très exposés à l'IA ont un emploi **environ 15 à 19 % en dessous** de la trajectoire attendue, alors que les profils expérimentés ne sont pas touchés. Le mécanisme : **moins d'embauches**, pas de licenciements massifs. Les auteurs insistent que ce sont des indicateurs précoces, pas des preuves causales [6].

**Ma lecture** : le métier de dev ne disparaît pas, mais la **première marche** (les tâches simples confiées aux juniors) est celle qui se fragilise le plus. Pour quelqu'un qui débute comme moi, il faut le savoir et s'y préparer.

## 4. Comment un développeur peut en faire un avantage

1. **Devenir un excellent « chef d'orchestre » de l'IA.** Savoir décrire un besoin précis, découper un problème, relire, tester. L'IA génère ; toi tu décides et tu valides. Les études sur les jeunes travailleurs montrent que l'emploi se maintient là où l'IA *complète* l'humain plutôt que de le remplacer [6].
2. **Miser sur ce que l'IA fait mal : le jugement.** Architecture, sécurité, compréhension du métier du client, compromis coût/qualité/délai. L'étude METR rappelle que sur du code complexe et existant, la valeur est dans la compréhension du contexte [5].
3. **Relire et tester sérieusement.** Du code généré, c'est du code à auditer. Écrire des tests, comprendre ce qui est produit : c'est ce qui fera la différence entre un dev et quelqu'un qui copie-colle.
4. **Construire des produits, pas seulement du code.** L'IA baisse le coût de fabrication : un dev seul peut livrer ce qui demandait une équipe. Idéal pour les projets perso, le freelance, les SaaS.
5. **Apprendre à intégrer l'IA dans les produits** (API de LLM, RAG, agents, automatisation). Les profils IA/ML font partie des métiers à la croissance la plus rapide [3].
6. **Rester curieux et apprendre en continu.** Les compétences évoluent vite ; l'adaptabilité est la compétence la plus durable.
7. **Se différencier par l'humain** : communication, pédagogie, compréhension des clients, portfolio visible (comme ce site), blog.

## 5. Conclusion

L'IA ne va pas « remplacer les développeurs » du jour au lendemain, mais elle va **remplacer les développeurs qui refusent de l'utiliser**, et rendre plus difficile l'entrée dans le métier. Les chiffres montrent à la fois un risque réel (surtout pour les débutants et les tâches administratives répétitives) et une énorme opportunité pour ceux qui apprennent à travailler *avec* elle.

[Termine par ta propre position et une question à tes lecteurs : et vous, comment utilisez-vous l'IA dans votre travail ?]

---

## Sources

1. Goldman Sachs Research, *The Potentially Large Effects of Artificial Intelligence on Economic Growth* (Briggs & Kodnani, mars 2023) : https://www.goldmansachs.com/insights/articles/generative-ai-could-raise-global-gdp-by-7-percent
2. FMI, Kristalina Georgieva, *AI Will Transform the Global Economy. Let's Make Sure It Benefits Humanity* (janvier 2024) : https://www.imf.org/en/blogs/articles/2024/01/14/ai-will-transform-the-global-economy-lets-make-sure-it-benefits-humanity
3. World Economic Forum, *Future of Jobs Report 2025* : https://www.weforum.org/press/2025/01/future-of-jobs-report-2025-78-million-new-job-opportunities-by-2030-but-urgent-upskilling-needed-to-prepare-workforces/
4. Peng et al., *The Impact of AI on Developer Productivity: Evidence from GitHub Copilot* (2023) : https://arxiv.org/abs/2302.06590
5. METR, *Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity* (juillet 2025) : https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ — mise à jour de février 2026 : https://metr.org/blog/2026-02-24-uplift-update/
6. Brynjolfsson, Chandar, Chen, Stanford Digital Economy Lab, *Canaries in the Coal Mine? Six Facts about the Recent Employment Effects of AI* : https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine/
