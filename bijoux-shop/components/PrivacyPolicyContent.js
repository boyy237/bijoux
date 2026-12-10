export default function PrivacyPolicyContent() {
  return (
    <article className="container section privacy-policy">
      <h1 className="section-title">Politique de confidentialité</h1>
      <p className="section-subtitle">Dernière mise à jour : 8 décembre 2026</p>

      <section>
        <h2>1. Responsable du traitement</h2>
        <p>
          Le site YOU Express est exploité par YOU Express, établi au Cameroun.
          Pour toute question ou demande relative à vos données personnelles,
          écrivez à <a href="mailto:Youexpress@gmail.com">Youexpress@gmail.com</a>.
        </p>
      </section>

      <section>
        <h2>2. Données traitées</h2>
        <ul>
          <li>
            Lors de la création d’un compte : nom, adresse email, numéro de
            téléphone et mot de passe. Le mot de passe est enregistré sous
            forme de hachage et non en clair.
          </li>
          <li>
            Lors d’une commande : produits et quantités, type de commande,
            informations de livraison (ville et adresse), mode et statut de
            paiement, ainsi que les informations nécessaires au suivi de la
            commande.
          </li>
          <li>
            Pour mesurer les visiteurs uniques : un identifiant aléatoire
            conservé dans un cookie. Son empreinte est enregistrée afin de
            compter les navigateurs sans enregistrer leur adresse IP dans ce
            compteur.
          </li>
          <li>
            Le contenu du panier est conservé dans le stockage local de votre
            navigateur pour vous permettre de le retrouver.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Pourquoi ces données sont-elles utilisées ?</h2>
        <p>
          Elles servent à créer et sécuriser votre compte, gérer les commandes,
          organiser la livraison, suivre les paiements, répondre aux demandes
          adressées au service client et mesurer le nombre de navigateurs qui
          visitent la boutique.
        </p>
      </section>

      <section>
        <h2>4. Cookies et stockage local</h2>
        <ul>
          <li>
            <code>bijoux_token</code> maintient votre session après connexion.
            Il est limité à la session du site et expire après 30 jours.
          </li>
          <li>
            <code>bijoux_visitor</code> distingue les navigateurs pour le
            compteur de visiteurs uniques et expire après deux ans.
          </li>
          <li>
            Le panier utilise le stockage local du navigateur ; il ne s’agit
            pas d’un cookie.
          </li>
        </ul>
        <p>
          Les cookies de session sont nécessaires au fonctionnement du compte.
          Le cookie de visiteurs sert uniquement au comptage décrit ci-dessus.
        </p>
      </section>

      <section>
        <h2>5. Prestataires et partage</h2>
        <p>
          Les données sont accessibles aux personnes autorisées à gérer la
          boutique et aux prestataires nécessaires à son fonctionnement :
          Render pour l’hébergement et la base de données, CinetPay lorsque
          vous choisissez un paiement en ligne, et Cloudinary pour le stockage
          des photos de produits importées par l’administration. Ces
          prestataires traitent les données selon leurs services et leurs
          propres engagements de confidentialité.
        </p>
        <p>
          Les informations de paiement sont traitées par CinetPay ; le site ne
          stocke pas les numéros de carte bancaire.
        </p>
      </section>

      <section>
        <h2>6. Conservation</h2>
        <p>
          Les informations de compte et de commande sont conservées aussi
          longtemps que nécessaire pour fournir les services, gérer les
          commandes et respecter les obligations applicables. Pour demander la
          suppression de votre compte ou de vos données, contactez-nous à
          l’adresse indiquée ci-dessus. Certaines informations liées aux
          commandes peuvent devoir être conservées lorsque la loi l’exige.
        </p>
      </section>

      <section>
        <h2>7. Vos demandes</h2>
        <p>
          Vous pouvez nous contacter pour demander l’accès à vos données, leur
          rectification ou leur suppression, ou poser une question sur leur
          utilisation. Nous traiterons votre demande conformément aux règles
          applicables au Cameroun.
        </p>
      </section>

      <section>
        <h2>8. Acceptation lors de l’inscription</h2>
        <p>
          La création d’un compte nécessite de cocher la case confirmant que
          vous avez lu et accepté cette politique. La date et la version de la
          politique acceptée sont enregistrées avec le compte.
        </p>
      </section>

      <style>{`
        .privacy-policy { max-width: 860px; }
        .privacy-policy section { margin-top: 30px; }
        .privacy-policy h2 { font-size: 1.15rem; margin-bottom: 10px; }
        .privacy-policy p, .privacy-policy li { color: var(--text); line-height: 1.75; }
        .privacy-policy ul { padding-left: 24px; }
        .privacy-policy li + li { margin-top: 8px; }
        .privacy-policy a { color: var(--primary-dark); text-decoration: underline; }
        .privacy-policy code { background: #f0eee8; border-radius: 4px; padding: 2px 5px; }
      `}</style>
    </article>
  );
}
