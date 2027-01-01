// Idiomas del juego. En el código los textos van en español, que hace de clave: tr('Volver') da 'Back' en inglés.
// Para añadir un texto, escríbelo con tr() y ponle su fila en TABLA; el build falla si falta (scripts/comprobar-idiomas.mjs).
// Para añadir un idioma, súmalo a IDIOMAS y pon una columna más en cada fila. Lo que va entre llaves se rellena al usarlo.
export const IDIOMAS = { es:'Español', en:'English', fr:'Français' };

// español (tras la barra va una nota para distinguir dos usos de la misma palabra; no se enseña), inglés, francés
const TABLA = [
  // Inicio y barra de menús
  ['Cargando el sendero…', 'Loading the trail…', 'Chargement du sentier…'],
  ['Perfil', 'Profile', 'Profil'],
  ['Récord', 'Best', 'Record'],
  ['Ajustes', 'Settings', 'Réglages'],
  ['Ranking', 'Ranking', 'Classement'],
  ['Mapa anterior', 'Previous map', 'Carte précédente'],
  ['Mapa siguiente', 'Next map', 'Carte suivante'],
  ['JUGAR', 'PLAY', 'JOUER'],
  ['ABRIR', 'UNLOCK', 'OUVRIR'],
  ['Menús', 'Menus', 'Menus'],
  ['Tienda', 'Shop', 'Boutique'],
  ['Apariencia', 'Animals', 'Animaux'],
  ['¡nuevo!', 'new', 'new'],
  ['Inicio', 'Home', 'Accueil'],
  ['Forja', 'Forge', 'Forge'],
  ['Equipos', 'Teams', 'Équipes'],
  ['Tienes {q} de {n}', 'You have {q} of {n}', 'Tu as {q} sur {n}'],
  ['Elegir objetos para la carrera.', 'Choose items for the run.', 'Choisir les objets pour la course.'],
  ['Llevas {lista}', 'You are taking {lista}', 'Tu emportes {lista}'],
  ['No llevas ninguno', 'You are not taking any', 'Tu n’en emportes aucun'],
  ['Próximamente', 'Coming soon', 'Bientôt'],
  ['Aquí podrás gastar tus monedas.', 'You will be able to spend your coins here.', 'Tu pourras dépenser tes pièces ici.'],
  ['Cerrar', 'Close', 'Fermer'],
  ['Volver', 'Back', 'Retour'],
  ['Listo', 'Done', 'OK'],
  ['Cancelar', 'Cancel', 'Annuler'],
  ['Reintentar', 'Try again', 'Réessayer'],
  ['Cargando…', 'Loading…', 'Chargement…'],
  ['y', 'and', 'et'],
  ['{q} de {n}', '{q} of {n}', '{q} sur {n}'],
  ['{n} monedas', '{n} coins', '{n} pièces'],

  // Mapas y sus objetos
  ['Campo', 'Meadow', 'Prairie'],
  ['Bosque', 'Forest', 'Forêt'],
  ['Nieve', 'Snow', 'Neige'],
  ['Playa', 'Beach', 'Plage'],
  ['Margarita', 'Daisy', 'Marguerite'],
  ['margaritas', 'daisies', 'marguerites'],
  ['Piña', 'Pine cone', 'Pomme de pin'],
  ['piñas', 'pine cones', 'pommes de pin'],
  ['Bloque de hielo', 'Ice block', 'Bloc de glace'],
  ['bloques de hielo', 'ice blocks', 'blocs de glace'],
  ['Concha rosa', 'Pink shell', 'Coquillage rose'],
  ['conchas rosas', 'pink shells', 'coquillages roses'],

  // Animales y sus variantes
  ['Zorro', 'Fox', 'Renard'],
  ['Zorro rojo', 'Red fox', 'Renard roux'], ['Rojo', 'Red', 'Roux'],
  ['Zorro otoñal', 'Autumn fox', 'Renard d’automne'], ['Otoñal', 'Autumn', 'Automne'],
  ['Zorro primavera', 'Spring fox', 'Renard de printemps'], ['Primavera', 'Spring', 'Printemps'],
  ['Zorro plateado', 'Silver fox', 'Renard argenté'], ['Plateado', 'Silver', 'Argenté'],
  ['Zorro ártico', 'Arctic fox', 'Renard arctique'], ['Ártico', 'Arctic', 'Arctique'],
  ['Zorro glaciar', 'Glacier fox', 'Renard des glaciers'], ['Glaciar', 'Glacier', 'Glacier'],
  ['Zorro dorado', 'Golden fox', 'Renard doré'], ['Dorado', 'Golden', 'Doré'],
  ['Zorro arcoíris', 'Rainbow fox', 'Renard arc-en-ciel'], ['Arcoíris', 'Rainbow', 'Arc-en-ciel'],
  ['Gato', 'Cat', 'Chat'],
  ['Gato naranja', 'Ginger cat', 'Chat roux'], ['Naranja', 'Ginger', 'Roux'],
  ['Gato gris', 'Grey cat', 'Chat gris'], ['Gris', 'Grey', 'Gris'],
  ['Perro', 'Dog', 'Chien'],
  ['Perro canela', 'Cinnamon dog', 'Chien cannelle'], ['Canela', 'Cinnamon', 'Cannelle'],
  ['Perro pastor', 'Sheepdog', 'Chien de berger'], ['Pastor', 'Sheepdog', 'Berger'],
  ['Lobo gris', 'Grey wolf', 'Loup gris'], ['Lobo', 'Wolf', 'Loup'],
  ['Cerdo', 'Pig', 'Cochon'],
  ['Cerdo rosa', 'Pink pig', 'Cochon rose'], ['Rosa', 'Pink', 'Rose'],
  ['Cerdo ibérico', 'Iberian pig', 'Cochon ibérique'], ['Ibérico', 'Iberian', 'Ibérique'],
  ['Ardilla', 'Squirrel', 'Écureuil'],
  ['Ardilla roja', 'Red squirrel', 'Écureuil roux'], ['Roja', 'Red', 'Roux'],
  ['Ardilla gris', 'Grey squirrel', 'Écureuil gris'],
  ['Oso', 'Bear', 'Ours'],
  ['Oso pardo', 'Brown bear', 'Ours brun'], ['Pardo', 'Brown', 'Brun'],
  ['Oso musgo', 'Moss bear', 'Ours mousse'], ['Musgo', 'Moss', 'Mousse'],
  ['Oso polar', 'Polar bear', 'Ours polaire'], ['Polar', 'Polar', 'Polaire'],
  ['Oso coral', 'Coral bear', 'Ours corail'], ['Coral', 'Coral', 'Corail'],
  ['Pingüino', 'Penguin', 'Manchot'],
  ['Pingüino emperador', 'Emperor penguin', 'Manchot empereur'], ['Emperador', 'Emperor', 'Empereur'],
  ['Oveja', 'Sheep', 'Mouton'],
  ['Oveja blanca', 'White sheep', 'Mouton blanc'], ['Blanca', 'White', 'Blanc'],
  ['Oveja negra', 'Black sheep', 'Mouton noir'], ['Negra', 'Black', 'Noir'],
  ['Vaca', 'Cow', 'Vache'],
  ['Vaca lechera', 'Dairy cow', 'Vache laitière'], ['Lechera', 'Dairy', 'Laitière'],
  ['Vaca parda', 'Brown cow', 'Vache brune'], ['Parda', 'Brown', 'Brune'],
  ['Vaca escocesa', 'Highland cow', 'Vache Highland'], ['Escocesa', 'Highland', 'Highland'],
  ['Caballo', 'Horse', 'Cheval'],
  ['Caballo alazán', 'Chestnut horse', 'Cheval alezan'], ['Alazán', 'Chestnut', 'Alezan'],
  ['Caballo tordo', 'Grey horse', 'Cheval gris'], ['Tordo', 'Grey', 'Gris'],
  ['Tigre', 'Tiger', 'Tigre'],
  ['Tigre de Bengala', 'Bengal tiger', 'Tigre du Bengale'], ['Bengala', 'Bengal', 'Bengale'],
  ['Tigre dientes de sable', 'Sabre-toothed tiger', 'Tigre à dents de sabre'], ['Dientes de sable', 'Sabre-toothed', 'Dents de sabre'],

  // Apariencia
  ['Equipado', 'Equipped', 'Équipé'],
  ['Lo tienes', 'Owned', 'Débloqué'],
  ['Equipar', 'Equip', 'Équiper'],
  ['Desbloquear', 'Unlock', 'Débloquer'],
  ['Antes tienes que desbloquear: {x}', 'First you need to unlock: {x}', 'Tu dois d’abord débloquer : {x}'],
  ['Ver', 'View', 'Voir'],

  // Consumibles y Forja
  ['Hucha', 'Piggy bank', 'Tirelire'],
  ['Imán', 'Magnet', 'Aimant'],
  ['Pluma', 'Feather', 'Plume'],
  ['Escudo', 'Shield', 'Bouclier'],
  ['Lupa', 'Magnifier', 'Loupe'],
  ['Las monedas valen el triple durante {n} segundos.', 'Coins are worth triple for {n} seconds.', 'Les pièces valent le triple pendant {n} secondes.'],
  ['Las monedas valen por cinco durante {n} segundos.', 'Coins are worth five times as much for {n} seconds.', 'Les pièces valent cinq fois plus pendant {n} secondes.'],
  ['Las monedas valen por diez durante {n} segundos.', 'Coins are worth ten times as much for {n} seconds.', 'Les pièces valent dix fois plus pendant {n} secondes.'],
  ['Atrae las monedas de los tres carriles durante {n} segundos.', 'Attracts coins from all three lanes for {n} seconds.', 'Attire les pièces des trois voies pendant {n} secondes.'],
  ['Puedes saltar otra vez en el aire durante {n} segundos.', 'You can jump again in mid-air for {n} seconds.', 'Tu peux ressauter en l’air pendant {n} secondes.'],
  ['Te protege de un choque durante {n} segundos. Al chocar se acaba.', 'Protects you from one crash for {n} seconds. It ends when you crash.', 'Te protège d’un choc pendant {n} secondes. Il disparaît au premier choc.'],
  ['Hace aparecer {n} objetos del mapa más adelante.', 'Makes {n} map items appear further ahead.', 'Fait apparaître {n} objets de la carte plus loin.'],
  ['Elige {n} objetos', 'Choose {n} items', 'Choisis {n} objets'],
  ['Para cambiar, quita uno.', 'To swap, remove one.', 'Pour changer, enlèves-en un.'],
  ['Toca los que quieras llevar.', 'Tap the ones you want to take.', 'Touche ceux que tu veux emporter.'],
  ['Aún no tienes ninguno: hazlos en la Forja.', 'You have none yet: make them in the Forge.', 'Tu n’en as pas encore : fabrique-les à la Forge.'],
  ['No te queda ninguno.', 'You have none left.', 'Il ne t’en reste plus.'],
  ['Ir a la Forja', 'Go to the Forge', 'Aller à la Forge'],
  ['Elige qué forjar', 'Choose what to forge', 'Choisis quoi forger'],
  ['La mesa te enseña lo que necesitas.', 'The table shows you what you need.', 'La table te montre ce qu’il te faut.'],
  ['¡{x} forjado!', '{x} forged!', '{x} forgé !'],
  ['¡{x} forjada!', '{x} forged!', '{x} forgée !'],
  ['Tócalo durante la carrera para usarlo.', 'Tap it during the run to use it.', 'Touche-le pendant la course pour l’utiliser.'],
  ['Ya llevas {n} objetos: elige en Inicio si quieres cambiar uno por este.', 'You are already taking {n} items: go to Home if you want to swap one for this.', 'Tu emportes déjà {n} objets : va dans Accueil si tu veux en échanger un.'],
  ['Forjar', 'Forge', 'Forger'],
  ['Ya puedes forjarlo', 'You can forge it now', 'Tu peux le forger'],
  ['Tienes {n}', 'You have {n}', 'Tu en as {n}'],

  // Carrera
  ['Usar {x}, tienes {n}', 'Use {x}, you have {n}', 'Utiliser {x}, tu en as {n}'],
  ['Pausa', 'Paused', 'Pause'],
  ['Distancia', 'Distance', 'Distance'],
  ['Monedas', 'Coins', 'Pièces'],
  ['Continuar', 'Resume', 'Continuer'],
  ['Salir al menú', 'Quit to menu', 'Quitter la course'],
  ['Chocaste', 'You crashed', 'Tu t’es cogné'],
  ['¡Nuevo récord!', 'New best!', 'Nouveau record !'],
  ['Récord {m} m', 'Best {m} m', 'Record {m} m'],
  ['Ya puedes abrir {x} en el menú', 'You can now unlock {x} in the menu', 'Tu peux ouvrir {x} dans le menu'],
  ['Otra vez', 'Play again', 'Rejouer'],
  ['Menú', 'Menu', 'Menu'],

  // Perfil
  ['Nombre', 'Name', 'Nom'],
  ['Cambiar foto de perfil', 'Change profile picture', 'Changer la photo de profil'],
  ['Foto de perfil', 'Profile picture', 'Photo de profil'],
  ['Distancia total', 'Total distance', 'Distance totale'],
  ['Así te ven los demás', 'This is how others see you', 'Voici comment les autres te voient'],
  ['Todavía no hay récord.', 'No best run yet.', 'Pas encore de record.'],
  ['Ahora mismo no se puede ver su récord.', 'Their best run can’t be shown right now.', 'Impossible de voir son record pour le moment.'],
  ['Ahora mismo no se puede ver tu marca semanal.', 'Your weekly run can’t be shown right now.', 'Impossible de voir ton score de la semaine pour le moment.'],
  ['Ahora mismo no se puede ver su marca semanal.', 'Their weekly run can’t be shown right now.', 'Impossible de voir son score de la semaine pour le moment.'],
  ['Esta semana no estás entre los 10 primeros.', 'You’re not in the top 10 this week.', 'Tu n’es pas dans le top 10 cette semaine.'],
  ['Esta semana no está entre los 10 primeros.', 'Not in the top 10 this week.', 'Pas dans le top 10 cette semaine.'],
  ['Esta semana', 'This week', 'Cette semaine'],
  ['Jugador oculto', 'Hidden player', 'Joueur masqué'],
  ['Ocultar o denunciar', 'Hide or report', 'Masquer ou signaler'],
  ['Ver el perfil de {x}', 'View {x}’s profile', 'Voir le profil de {x}'],

  // Ranking y premios
  ['Ranking semanal', 'Weekly ranking', 'Classement'],
  ['Jugadores', 'Players', 'Joueurs'],
  ['Las 10 carreras más largas.', 'The 10 longest runs.', 'Les 10 plus longues courses.'],
  ['Cuenta la segunda mejor marca del equipo, y el premio es para cada jugador.', 'The team’s second-best run counts, and every player gets the prize.', 'Le deuxième meilleur score de l’équipe compte, et chaque joueur reçoit le prix.'],
  ['Quedan {n} días.', '{n} days left.', 'Encore {n} jours.'],
  ['Queda 1 día.', '1 day left.', 'Encore 1 jour.'],
  ['Quedan {n} horas.', '{n} hours left.', 'Encore {n} heures.'],
  ['Queda menos de 1 hora.', 'Less than 1 hour left.', 'Moins d’une heure.'],
  ['tú', 'you', 'toi'],
  ['Esta semana aún no hay marcas. ¡Estrena tú el ranking!', 'No runs yet this week. Be the first!', 'Aucun score cette semaine. Lance le classement !'],
  ['Tu mejor carrera de esta semana: {m} m.', 'Your best run this week: {m} m.', 'Ta meilleure course de la semaine : {m} m.'],
  ['Esta semana aún no has corrido.', 'You haven’t run yet this week.', 'Tu n’as pas encore couru cette semaine.'],
  ['Esta cuenta es de prueba y no entra en el ranking.', 'This is a test account and doesn’t enter the ranking.', 'Ce compte est un compte de test et ne participe pas au classement.'],
  ['Esta semana aún no puntúa ningún equipo. Hacen falta dos jugadores con marca.', 'No team has scored yet this week. It takes two players with a run.', 'Aucune équipe n’a encore marqué cette semaine. Il faut deux joueurs avec un score.'],
  ['Entra en un equipo para participar.', 'Join a team to take part.', 'Rejoins une équipe pour participer.'],
  ['A {x} le falta otro jugador con marca para puntuar.', '{x} needs one more player with a run to score.', 'Il manque à {x} un autre joueur avec un score pour marquer.'],
  ['A {x} le faltan dos jugadores con marca para puntuar.', '{x} needs two players with a run to score.', 'Il manque à {x} deux joueurs avec un score pour marquer.'],
  ['Ver el equipo {x}', 'View team {x}', 'Voir l’équipe {x}'],
  ['El ranking no responde ahora mismo.', 'The ranking isn’t responding right now.', 'Le classement ne répond pas pour le moment.'],
  ['Sin conexión no se puede ver el ranking.', 'You need a connection to see the ranking.', 'Il faut une connexion pour voir le classement.'],
  ['¡Premio semanal!', 'Weekly prize!', 'Prix de la semaine !'],
  ['¡Premios semanales!', 'Weekly prizes!', 'Prix de la semaine !'],
  ['Así quedaste en el ranking. Las monedas ya son tuyas.', 'This is how you ranked. The coins are already yours.', 'Voici ton classement. Les pièces sont déjà à toi.'],
  ['Semana del {f}', 'Week of {f}', 'Semaine du {f}'],
  ['Con tu equipo, semana del {f}', 'With your team, week of {f}', 'Avec ton équipe, semaine du {f}'],
  ['Apariencia nueva, solo para ganadores', 'New animal, for winners only', 'Nouvel animal, réservé aux gagnants'],
  ['Ver en Apariencia', 'View in Animals', 'Voir dans Animaux'],
  ['Genial', 'Great', 'Super'],

  // Denunciar y ocultar
  ['Denunciar equipo', 'Report team', 'Signaler l’équipe'],
  ['Avísanos si el nombre o la descripción del equipo son ofensivos.', 'Let us know if the team’s name or description is offensive.', 'Préviens-nous si le nom ou la description de l’équipe est offensant.'],
  ['Si lo ocultas, dejarás de ver su nombre en este dispositivo.', 'If you hide this player, you’ll no longer see their name on this device.', 'Si tu masques ce joueur, tu ne verras plus son nom sur cet appareil.'],
  ['Mostrar jugador', 'Show player', 'Afficher le joueur'],
  ['Ocultar jugador', 'Hide player', 'Masquer le joueur'],
  ['Denunciar contenido ofensivo', 'Report offensive content', 'Signaler un contenu offensant'],
  ['Denunciar nombre ofensivo', 'Report offensive name', 'Signaler un nom offensant'],
  ['Denunciar trampas', 'Report cheating', 'Signaler une triche'],
  ['Enviando…', 'Sending…', 'Envoi…'],
  ['Denuncia enviada. La revisaremos.', 'Report sent. We’ll review it.', 'Signalement envoyé. Nous allons l’examiner.'],
  ['No se ha podido enviar. Inténtalo otra vez.', 'It couldn’t be sent. Try again.', 'L’envoi a échoué. Réessaie.'],

  // Ajustes
  ['Sonido', 'Sound', 'Sons'],
  ['Música', 'Music', 'Musique'],
  ['Vibración', 'Vibration', 'Vibration'],
  ['Gráficos', 'Graphics', 'Graphismes'],
  ['Alta', 'High', 'Élevés'],
  ['Baja', 'Low', 'Bas'],
  ['Idioma', 'Language', 'Langue'],
  ['Borrar progreso', 'Erase progress', 'Effacer la progression'],
  ['Toca otra vez para borrarlo todo', 'Tap again to erase everything', 'Touche encore pour tout effacer'],
  ['También se quitará tu marca de las clasificaciones de esta semana y saldrás de tu equipo.', 'Your run will also be removed from this week’s rankings and you’ll leave your team.', 'Ton score sera aussi retiré des classements de la semaine et tu quitteras ton équipe.'],
  ['Privacidad', 'Privacy', 'Confidentialité'],
  ['Condiciones de uso', 'Terms of use', 'Conditions d’utilisation'],
  ['Eliminar cuenta', 'Delete account', 'Supprimer le compte'],
  ['Se borrarán para siempre tu cuenta de Sendero, tu partida, tus marcas del ranking y tu sitio en el equipo. Tu cuenta de Google no cambia.', 'Your Sendero account, your saved game, your ranking results and your place in the team will be deleted forever. Your Google account doesn’t change.', 'Ton compte Sendero, ta partie, tes scores du classement et ta place dans l’équipe seront supprimés définitivement. Ton compte Google ne change pas.'],
  ['Para confirmarlo, entra otra vez con la misma cuenta.', 'To confirm, sign in again with the same account.', 'Pour confirmer, reconnecte-toi avec le même compte.'],
  ['Confirmar con Google y eliminar', 'Confirm with Google and delete', 'Confirmer avec Google et supprimer'],

  // Cuenta y partida en la nube
  ['Entra para jugar', 'Sign in to play', 'Connecte-toi pour jouer'],
  ['Necesitas una cuenta de Google. En ella se guarda tu partida, y la puedes seguir en otro dispositivo.', 'You need a Google account. It keeps your game saved so you can continue on another device.', 'Il te faut un compte Google. Ta partie y est enregistrée et tu peux la continuer sur un autre appareil.'],
  ['Lo que ya has conseguido aquí se conserva.', 'What you’ve already earned here is kept.', 'Ce que tu as déjà gagné ici est conservé.'],
  ['Continuar con Google', 'Continue with Google', 'Continuer avec Google'],
  ['Al continuar aceptas las', 'By continuing you accept the', 'En continuant, tu acceptes les'],
  ['condiciones de uso', 'terms of use', 'conditions d’utilisation'],
  ['y la', 'and the', 'et la'],
  ['política de privacidad', 'privacy policy', 'politique de confidentialité'],
  ['Buscando tu partida…', 'Looking for your saved game…', 'Recherche de ta partie…'],
  ['Cambiar de cuenta', 'Switch account', 'Changer de compte'],
  ['Elegir partida', 'Choose game', 'Choisir la partie'],
  ['¿Con qué partida sigues?', 'Which game do you want to keep?', 'Quelle partie veux-tu garder ?'],
  ['Tu cuenta ya tiene otra partida. La que no elijas se pierde.', 'Your account already has another saved game. The one you don’t choose will be lost.', 'Ton compte a déjà une autre partie. Celle que tu ne choisis pas sera perdue.'],
  ['La de tu cuenta', 'The one in your account', 'Celle de ton compte'],
  ['La de este dispositivo', 'The one on this device', 'Celle de cet appareil'],
  ['Récord {m} m · {n} monedas · {p} partidas', 'Best {m} m · {n} coins · {p} runs', 'Record {m} m · {n} pièces · {p} courses'],
  ['La sesión ha caducado. Vuelve a entrar.', 'Your session has expired. Sign in again.', 'Ta session a expiré. Reconnecte-toi.'],
  ['El navegador ha bloqueado la ventana de Google. Vuelve a tocar el botón.', 'The browser blocked the Google window. Tap the button again.', 'Le navigateur a bloqué la fenêtre de Google. Touche encore le bouton.'],
  ['Sin conexión. Conéctate para entrar.', 'No connection. Go online to sign in.', 'Pas de connexion. Connecte-toi à Internet pour entrer.'],
  ['No se ha podido entrar. Inténtalo otra vez.', 'Couldn’t sign in. Try again.', 'La connexion a échoué. Réessaie.'],
  ['No se puede cambiar de cuenta hasta guardar tu partida en la nube. Revisa la conexión.', 'You can’t switch accounts until your game is saved to the cloud. Check your connection.', 'Tu ne peux pas changer de compte tant que ta partie n’est pas enregistrée dans le cloud. Vérifie ta connexion.'],
  ['Esa no es la cuenta con la que juegas. Elige la misma.', 'That isn’t the account you play with. Choose the same one.', 'Ce n’est pas le compte avec lequel tu joues. Choisis le même.'],
  ['Eliminando la cuenta…', 'Deleting the account…', 'Suppression du compte…'],
  ['Tu cuenta y tus datos se han eliminado.', 'Your account and your data have been deleted.', 'Ton compte et tes données ont été supprimés.'],
  ['No se ha podido eliminar todo. Inténtalo otra vez.', 'Not everything could be deleted. Try again.', 'Tout n’a pas pu être supprimé. Réessaie.'],
  ['Sin conexión. Conéctate para eliminar la cuenta.', 'No connection. Go online to delete the account.', 'Pas de connexion. Connecte-toi à Internet pour supprimer le compte.'],
  ['Guardando en la nube…', 'Saving to the cloud…', 'Enregistrement dans le cloud…'],
  ['Partida guardada en la nube.', 'Game saved to the cloud.', 'Partie enregistrée dans le cloud.'],
  ['Hay dos partidas distintas.', 'There are two different saved games.', 'Il y a deux parties différentes.'],
  ['La nube no responde bien. Se intentará más tarde.', 'The cloud isn’t responding properly. We’ll try again later.', 'Le cloud répond mal. Nouvel essai plus tard.'],
  ['Sin conexión. Se guardará en la nube más tarde.', 'No connection. It will be saved to the cloud later.', 'Pas de connexion. L’enregistrement dans le cloud se fera plus tard.'],

  // Actualización
  ['Hay una versión nueva', 'There’s a new version', 'Nouvelle version disponible'],
  ['Actualizar', 'Update', 'Mettre à jour'],
  ['Para seguir jugando, instala la nueva versión de Google Play. Tu partida se conserva.', 'To keep playing, install the new version from Google Play. Your progress is kept.', 'Pour continuer à jouer, installe la nouvelle version depuis Google Play. Ta partie est conservée.'],
  ['Para seguir jugando, descarga la nueva versión e instálala encima de esta. Tu partida se conserva.', 'To keep playing, download the new version and install it over this one. Your progress is kept.', 'Pour continuer à jouer, télécharge la nouvelle version et installe-la par-dessus celle-ci. Ta partie est conservée.'],
  ['Para seguir jugando, carga la nueva versión. Tu partida se conserva.', 'To keep playing, load the new version. Your progress is kept.', 'Pour continuer à jouer, charge la nouvelle version. Ta partie est conservée.'],
  ['Tienes la v{v}', 'You have v{v}', 'Tu as la v{v}'],
  ['Nueva: v{v}', 'New: v{v}', 'Nouvelle : v{v}'],

  // Equipos
  ['Equipo', 'Team', 'Équipe'],
  ['Tu equipo', 'Your team', 'Ton équipe'],
  ['Tú', 'You', 'Toi'],
  ['Jefe', 'Leader', 'Chef'],
  ['Jefe del equipo', 'Team leader', 'Chef de l’équipe'],
  ['Desde el {f}', 'Since {f}', 'Depuis le {f}'],
  ['Juega en un equipo de hasta {n} jugadores.', 'Play in a team of up to {n} players.', 'Joue dans une équipe de {n} joueurs maximum.'],
  ['Para crear un equipo o unirte a uno hace falta una cuenta.', 'You need an account to create or join a team.', 'Il faut un compte pour créer ou rejoindre une équipe.'],
  ['En el equipo te verán como {x}. Puedes cambiarlo en tu perfil.', 'Your team will see you as {x}. You can change it in your profile.', 'Ton équipe te verra sous le nom {x}. Tu peux le changer dans ton profil.'],
  ['Crear equipo', 'Create team', 'Créer une équipe'],
  ['Editar equipo', 'Edit team', 'Modifier l’équipe'],
  ['Buscar equipo', 'Find a team', 'Chercher une équipe'],
  ['Unirse con código', 'Join with a code', 'Rejoindre avec un code'],
  ['Unirse a un equipo', 'Join a team', 'Rejoindre une équipe'],
  ['Unirme', 'Join', 'Rejoindre'],
  ['Entrando…', 'Joining…', 'Un instant…'],
  ['Equipo completo', 'Team full', 'Équipe complète'],
  ['Nombre de equipo', 'Team name', 'Nom de l’équipe'],
  ['Descripción', 'Description', 'Description'],
  ['Emblema', 'Emblem', 'Emblème'],
  ['Color', 'Colour', 'Couleur'],
  ['Forma', 'Shape', 'Forme'],
  ['Clásico', 'Classic', 'Classique'],
  ['Hexágono', 'Hexagon', 'Hexagone'],
  ['Redondo', 'Round', 'Rond'],
  ['Estandarte', 'Banner', 'Bannière'],
  ['Rojo|color', 'Red', 'Rouge'],
  ['Naranja|color', 'Orange', 'Orange'],
  ['Amarillo|color', 'Yellow', 'Jaune'],
  ['Verde|color', 'Green', 'Vert'],
  ['Turquesa|color', 'Turquoise', 'Turquoise'],
  ['Azul|color', 'Blue', 'Bleu'],
  ['Morado|color', 'Purple', 'Violet'],
  ['Negro|color', 'Black', 'Noir'],
  ['Mientras haya sitio, cualquier jugador puede encontrarlo y unirse.', 'While there’s room, any player can find it and join.', 'Tant qu’il y a de la place, n’importe quel joueur peut la trouver et la rejoindre.'],
  ['Guardando…', 'Saving…', 'Enregistrement…'],
  ['Guardar cambios', 'Save changes', 'Enregistrer'],
  ['El nombre necesita al menos {n} letras.', 'The name needs at least {n} letters.', 'Le nom doit avoir au moins {n} lettres.'],
  ['Buscando tu equipo…', 'Looking for your team…', 'Recherche de ton équipe…'],
  ['Buscando equipos con sitio…', 'Looking for teams with room…', 'Recherche d’équipes avec de la place…'],
  ['Ahora no hay equipos con sitio. Puedes crear el tuyo.', 'No teams have room right now. You can create your own.', 'Aucune équipe n’a de place pour le moment. Tu peux créer la tienne.'],
  ['Ver otros equipos', 'See other teams', 'Voir d’autres équipes'],
  ['Ver el equipo {x}, {q} de {n} jugadores', 'View team {x}, {q} of {n} players', 'Voir l’équipe {x}, {q} joueurs sur {n}'],
  ['Código del equipo', 'Team code', 'Code de l’équipe'],
  ['Buscando…', 'Searching…', 'Recherche…'],
  ['Ver equipo', 'View team', 'Voir l’équipe'],
  ['Pídeselo a alguien del equipo: lo tiene en su pestaña Equipos.', 'Ask someone in the team: it’s in their Teams tab.', 'Demande-le à un membre de l’équipe : il est dans son onglet Équipes.'],
  ['Marcas de la semana', 'This week’s runs', 'Scores de la semaine'],
  ['Sin marca', 'No run yet', 'Pas de score'],
  ['Marca no disponible', 'Run not available', 'Score indisponible'],
  ['Puntúa', 'Counts', 'Compte'],
  ['Puntuación', 'Score', 'Score'],
  ['Puntúa {m}, su segunda mejor marca', 'Scores {m}, its second-best run', 'Score de {m}, son deuxième meilleur résultat'],
  ['Queda 1 sitio libre', '1 place left', '1 place libre'],
  ['Quedan {n} sitios libres', '{n} places left', '{n} places libres'],
  ['Buscando el puesto…', 'Looking for the position…', 'Recherche de la place…'],
  ['No se ha podido ver el puesto', 'Position not available', 'Place indisponible'],
  ['en la clasificación', 'in the ranking', 'au classement'],
  ['Fuera de los 10 primeros', 'Outside the top 10', 'Hors du top 10'],
  ['Aún sin puesto', 'Not ranked yet', 'Pas encore classée'],
  ['Ver la clasificación', 'View the ranking', 'Voir le classement'],
  ['Código para unirse', 'Code to join', 'Code pour rejoindre'],
  ['Copiar', 'Copy', 'Copier'],
  ['Copiado', 'Copied', 'Copié'],
  ['Compartir', 'Share', 'Partager'],
  ['Únete a mi equipo «{x}» en Sendero con el código {codigo}', 'Join my team “{x}” in Sendero with the code {codigo}', 'Rejoins mon équipe « {x} » dans Sendero avec le code {codigo}'],
  ['No se ha podido copiar. Apunta el código.', 'It couldn’t be copied. Write the code down.', 'La copie a échoué. Note le code.'],
  ['Editar', 'Edit', 'Modifier'],
  ['Salir del equipo', 'Leave team', 'Quitter l’équipe'],
  ['Toca otra vez para salir', 'Tap again to leave', 'Touche encore pour quitter'],
  ['Toca otra vez: el equipo se borrará', 'Tap again: the team will be deleted', 'Touche encore : l’équipe sera supprimée'],
  ['Expulsar del equipo', 'Remove from team', 'Exclure de l’équipe'],
  ['Toca otra vez para expulsar', 'Tap again to remove', 'Touche encore pour exclure'],
  ['El código del equipo cambiará, y sin él no podrá volver hasta pasadas 48 horas.', 'The team code will change, and without it they can’t come back for 48 hours.', 'Le code de l’équipe changera et, sans lui, ce joueur ne pourra pas revenir avant 48 heures.'],
  ['Te expulsaron de este equipo. Puedes volver con su código o a partir del {f}.', 'You were removed from this team. You can come back with its code or from {f}.', 'Tu as été exclu de cette équipe. Tu peux revenir avec son code ou à partir du {f}.'],
  ['Este equipo ya no existe.', 'This team no longer exists.', 'Cette équipe n’existe plus.'],
  ['Ahora mismo no se pueden ver sus jugadores.', 'Its players can’t be shown right now.', 'Impossible de voir ses joueurs pour le moment.'],
  ['La nube no responde bien. Inténtalo más tarde.', 'The cloud isn’t responding properly. Try again later.', 'Le cloud répond mal. Réessaie plus tard.'],
  ['Sin conexión. Inténtalo otra vez.', 'No connection. Try again.', 'Pas de connexion. Réessaie.'],
  ['No se ha podido crear. Inténtalo otra vez.', 'It couldn’t be created. Try again.', 'La création a échoué. Réessaie.'],
  ['El código tiene {n} letras y números.', 'The code has {n} letters and numbers.', 'Le code comporte {n} lettres et chiffres.'],
  ['No hay ningún equipo con ese código.', 'There’s no team with that code.', 'Aucune équipe n’a ce code.'],
  ['Ese equipo ya no existe.', 'That team no longer exists.', 'Cette équipe n’existe plus.'],
  ['El equipo se ha llenado.', 'The team is now full.', 'L’équipe est maintenant complète.'],
];
// En francés, los signos dobles llevan delante un espacio que no se parte
const fino = texto => texto.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
export const TEXTOS = {
  en:Object.fromEntries(TABLA.map(([es, en]) => [es, en])),
  fr:Object.fromEntries(TABLA.map(([es, , fr]) => [es, fino(fr)])),
};

let actual = 'es';
export const idioma = () => actual; // también vale para toLocaleString
// Texto en el idioma actual; si no está traducido, en español
export const tr = (es, datos = {}) => (TEXTOS[actual]?.[es] ?? es.split('|')[0]).replace(/\{(\w+)\}/g, (_, k) => datos[k]);
// Hace que esos campos, escritos en español, se lean siempre en el idioma actual
export function traducibles(lista, ...campos){
  for(const o of lista) for(const c of campos){ const es = o[c]; Object.defineProperty(o, c, { get:() => tr(es), enumerable:true }); }
}
export function ordinal(n){
  if(actual === 'en') return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  return actual === 'fr' ? n + (n === 1 ? 'er' : 'e') : n + '.º';
}
export const paginaLegal = nombre => `https://albertopoty.github.io/Sendero/${nombre}.html?idioma=${actual}`;

// El primer idioma del dispositivo que tenga el juego. Las otras lenguas de España pasan al español; las demás, al inglés.
export function idiomaDispositivo(){
  for(const l of navigator.languages || [navigator.language]){
    const id = String(l).slice(0, 2).toLowerCase();
    if(id in IDIOMAS) return id;
    if(['ca', 'gl', 'eu'].includes(id)) return 'es';
  }
  return 'en';
}

// ---------- Textos fijos del HTML ----------
export const normal = texto => texto.replace(/\s+/g, ' ').trim();
const fijos = []; // { poner, es }: cada texto o aria-label que ya estaba en el HTML
function recogerFijos(){
  const conocidos = TEXTOS.en, nodos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while(nodos.nextNode()){
    const n = nodos.currentNode, es = normal(n.data), [antes, despues] = [/^\s*/, /\s*$/].map(r => n.data.match(r)[0]);
    if(es in conocidos) fijos.push({ es, poner:x => { n.data = antes + x + despues; } });
  }
  for(const e of document.querySelectorAll('[aria-label]')){
    const es = e.getAttribute('aria-label');
    if(es in conocidos) fijos.push({ es, poner:x => e.setAttribute('aria-label', x) });
  }
}
// Cambia el idioma; sin uno válido, el del dispositivo
export function ponerIdioma(id){
  actual = id in IDIOMAS ? id : idiomaDispositivo();
  document.documentElement.lang = actual;
  for(const { es, poner } of fijos) poner(tr(es));
  for(const a of document.querySelectorAll('[data-legal]')) a.href = paginaLegal(a.dataset.legal);
}
if(typeof document !== 'undefined'){
  recogerFijos();
  let guardado; // el elegido en Ajustes, para no esperar a que arranque el juego
  try{ guardado = JSON.parse(localStorage.getItem('sendero3d.v1'))?.ajustes?.idioma; }catch(e){}
  ponerIdioma(new URLSearchParams(location.search).get('idioma') ?? guardado);
}

// Páginas sueltas (privacidad, condiciones, eliminar cuenta): llevan un <main lang> por idioma y se enseña el que toca, que se puede cambiar arriba.
export function paginaPorIdioma(){
  for(const m of document.querySelectorAll('main')){
    m.hidden = m.lang !== actual;
    m.insertAdjacentHTML('afterbegin', `<nav class="idiomas">${Object.entries(IDIOMAS).map(([id, nombre]) =>
      id === actual ? `<b>${nombre}</b>` : `<a href="?idioma=${id}" lang="${id}">${nombre}</a>`).join(' · ')}</nav>`);
  }
  document.title = document.querySelector('main:not([hidden]) h1').textContent;
  for(const a of document.querySelectorAll('main a[href$=".html"]')) a.search = `?idioma=${actual}`;
}
