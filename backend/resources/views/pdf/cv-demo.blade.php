<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>CV de {{ $etudiant->nom }}</title>
    <style>
        body { font: 12pt/1.6 'DejaVu Sans', sans-serif; color: #183936; margin: 36pt; }
        h1 { font-size: 24pt; line-height: 1.15; margin: 12pt 0 4pt; }
        h2 { font-size: 14pt; color: #00695c; margin: 28pt 0 4pt; }
        small { color: #00695c; letter-spacing: 1pt; }
    </style>
</head>
<body>
    <small>NEXUSINTERN · CV DE DÉMONSTRATION</small>
    <h1>{{ $etudiant->nom }}</h1>
    {{ $etudiant->filiere }} · {{ $etudiant->niveau_etude }}
    <h2>Profil</h2>
    {{ $etudiant->bio }}
    <h2>Compétences</h2>
    {{ $competences->pluck('nom')->join(' · ') }}
</body>
</html>
