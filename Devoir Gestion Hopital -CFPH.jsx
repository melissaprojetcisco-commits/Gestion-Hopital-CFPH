import { useEffect, useState } from 'react'
import { lister, ajouter, modifier, supprimer } from '../api'

const formVide = { Nom: '', Prenom: '', Sexe: 'Masculin', Age: '', Tel: '', Adresse: '', Email: '' }

function Patients() {
  const [patients, setPatients] = useState([])
  const [form, setForm] = useState(formVide)
  const [idEnEdition, setIdEnEdition] = useState(null)
  const [recherche, setRecherche] = useState('')
  const [message, setMessage] = useState('')

  async function charger() {
    try {
      setPatients(await lister('patients'))
    } catch (erreur) {
      setMessage(erreur.message)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  function changer(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function annuler() {
    setForm(formVide)
    setIdEnEdition(null)
  }

  async function enregistrer(e) {
    e.preventDefault()
    try {
      if (idEnEdition) {
        await modifier('patients', idEnEdition, form)
        setMessage('Patient modifié.')
      } else {
        const aujourdhui = new Date().toLocaleDateString('en-CA')
        await ajouter('patients', { ...form, Date_enregistrement: aujourdhui })
        setMessage('Patient ajouté.')
      }
      annuler()
      charger()
    } catch (erreur) {
      setMessage(erreur.message)
    }
  }

  function editer(patient) {
    setForm({
      Nom: patient.Nom ?? '',
      Prenom: patient.Prenom ?? '',
      Sexe: patient.Sexe ?? 'Masculin',
      Age: patient.Age ?? '',
      Tel: patient.Tel ?? '',
      Adresse: patient.Adresse ?? '',
      Email: patient.Email ?? '',
      Date_enregistrement: patient.Date_enregistrement?.slice(0, 10) ?? null
    })
    setIdEnEdition(patient.Id_Patient)
  }

  async function effacer(id) {
    if (!confirm('Supprimer ce patient ?')) return
    try {
      await supprimer('patients', id)
      setMessage('Patient supprimé.')
      charger()
    } catch {
      setMessage('Suppression impossible : ce patient a sans doute des consultations.')
    }
  }

  const patientsAffiches = patients.filter((p) =>
    (p.Nom + ' ' + p.Prenom).toLowerCase().includes(recherche.toLowerCase())
  )

  return (
    <div>
      <h1>Patients</h1>
      {message && <p className="message">{message}</p>}

      <form className="carte" onSubmit={enregistrer}>
        <h2>{idEnEdition ? 'Modifier le patient' : 'Nouveau patient'}</h2>
        <input name="Nom" placeholder="Nom" value={form.Nom} onChange={changer} maxLength={50} required />
        <input name="Prenom" placeholder="Prénom" value={form.Prenom} onChange={changer} maxLength={50} required />
        <select name="Sexe" value={form.Sexe} onChange={changer}>
          <option>Masculin</option>
          <option>Féminin</option>
        </select>
        <input name="Age" type="number" min="0" max="130" placeholder="Âge" value={form.Age} onChange={changer} required />
        <input name="Tel" placeholder="Téléphone" value={form.Tel} onChange={changer} maxLength={20} />
        <input name="Adresse" placeholder="Adresse" value={form.Adresse} onChange={changer} maxLength={100} />
        <input name="Email" type="email" placeholder="Email" value={form.Email} onChange={changer} maxLength={50} />
        <button>{idEnEdition ? 'Enregistrer' : 'Ajouter'}</button>
        {idEnEdition && <button type="button" onClick={annuler}>Annuler</button>}
      </form>

      <input
        className="recherche"
        placeholder="Rechercher un patient…"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Sexe</th>
            <th>Âge</th>
            <th>Téléphone</th>
            <th>Adresse</th>
            <th>Email</th>
            <th>Enregistré le</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patientsAffiches.map((p) => (
            <tr key={p.Id_Patient}>
              <td>{p.Id_Patient}</td>
              <td>{p.Nom}</td>
              <td>{p.Prenom}</td>
              <td>{p.Sexe}</td>
              <td>{p.Age}</td>
              <td>{p.Tel}</td>
              <td>{p.Adresse}</td>
              <td>{p.Email}</td>
              <td>{p.Date_enregistrement?.slice(0, 10)}</td>
              <td>
                <button onClick={() => editer(p)}>Modifier</button>
                <button className="danger" onClick={() => effacer(p.Id_Patient)}>Supprimer</button>
              </td>
            </tr>
          ))}
          {patientsAffiches.length === 0 && (
            <tr>
              <td colSpan="10">Aucun patient.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default Patients
