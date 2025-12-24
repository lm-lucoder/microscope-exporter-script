// ==UserScript==
// @name         Microscope JSON Exporter
// @namespace    http://tampermonkey.net/
// @version      2025-12-24
// @description  try to take over the world!
// @author       You
// @match        https://microscope.skyjedi.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=skyjedi.com
// @grant        none
// ==/UserScript==

const PERIODS = '.h-100.mx-2.colWidth.col.col-sm-3';
const EVENTS = '.h-100.mx-2.colWidth.col.col-sm-4';
const SCENES = '.h-100.mx-2.colWidth.col.col-sm-3';

const EDIT_BUTTON = 'button.mx-2.btn.btn-secondary.btn-sm';

const NAV_BUTTONS = 'li.py-0.px-0.breadcrumb-item';

const CARD_HEADER = '.card-header';
const CARD_BODY = '.card-body';

const CARD_FOOTER_BUTTON = '.float-right.btn.btn-secondary.btn-sm';
const CARD_HEADER_TITLE = '.font-weight-bold';
const CARD_BODY_TEXT = '.card-text';

(function () {
  'use strict';
  setTimeout(start, 1000);
})();

function start() {
  const exporter = new Exporter()
  createExportButton(exporter)
}

function createExportButton(exporter) {
  const editButton = document.querySelector(EDIT_BUTTON)
  const parentEllement = editButton.parentElement
  const exportButton = document.createElement('button')
  exportButton.textContent = 'Exportar JSON'
  exportButton.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    exporter.export()
  })
  exportButton.classList.add('btn', 'btn-secondary', 'btn-sm')
  parentEllement.appendChild(exportButton)
}
class Exporter {
  constructor() {
    this.periodIndex = 0
    this.eventIndex = 0
    this.sceneIndex = 0

    this.library = []
  }

  export() {
    const periodsLength = this.getPeriods().length
    for (let i = 0; i < periodsLength; i++) {
      const actualPeriod = this.getPeriods(i)
      const periodContent = this.getPeriodContent(actualPeriod)
      this.library.push(periodContent)
    }

    // Copiar o conteúdo da library como JSON para o clipboard do usuário
    const json = JSON.stringify(this.library, null, 2)
    console.log('CONTEÚDO EXPORTADO', json)
    this.copyToClipboardFallback(json)
    alert('Conteúdo exportado para o clipboard')
  }
  getPeriods(index) {
    this.periods = document.querySelectorAll(PERIODS)
    if (index !== undefined && index !== null) {
      return this.periods[index]
    } else {
      return this.periods
    }
  }
  getEvents(index) {
    this.events = document.querySelectorAll(EVENTS)
    if (index !== undefined && index !== null) {
      return this.events[index]
    } else {
      return this.events
    }
  }
  getScenes(index) {
    this.scenes = document.querySelectorAll(SCENES)
    if (index !== undefined && index !== null) {
      return this.scenes[index]
    } else {
      return this.scenes
    }
  }
  getPeriodContent(periodCard) {
    const periodCardFooterButton = this.getCardFooterButton(periodCard)
    const periodCardContent = this.getCardContent(periodCard)

    const periodData = {
      title: periodCardContent.title,
      description: periodCardContent.description,
      events: []
    }

    periodCardFooterButton.click()

    const events = this.getEvents()
    for (let i = 0; i < events.length; i++) {
      const scenes = []

      const actualEvent = this.getEvents(i)
      const eventCardFooterButton = this.getCardFooterButton(actualEvent)
      const eventContent = this.getCardContent(actualEvent)

      eventCardFooterButton.click()

      const actualScenes = this.getScenes()
      for (let j = 0; j < actualScenes.length; j++) {
        const actualScene = this.getScenes(j)
        const sceneContent = this.getCardContent(actualScene)
        scenes.push({
          title: sceneContent.title,
          description: sceneContent.description,
        })
      }

      this.getNavButtons()[1].click()


      periodData.events.push({
        title: eventContent.title,
        description: eventContent.description,
        scenes
      })
    }
    const navButtons = this.getNavButtons()
    navButtons[0].click()
    return periodData
  }
  getCardFooterButton(card) {
    return card.querySelector(CARD_FOOTER_BUTTON)
  }
  getCardContent(card) {
    const cardHeader = card.querySelector(CARD_HEADER)
    const cardHeaderTitle = cardHeader.querySelector(CARD_HEADER_TITLE)
    const cardBody = card.querySelector(CARD_BODY)
    const cardBodyText = cardBody.querySelector(CARD_BODY_TEXT)
    return {
      title: cardHeaderTitle.textContent,
      description: cardBodyText.textContent,
    }
  }
  getNavButtons() {
    const rawNavButtons = document.querySelectorAll(NAV_BUTTONS)
    const navButtons = Array.from(rawNavButtons).map(li => li.querySelector('button'))
    this.navButtons = navButtons
    return navButtons
  }

  copyToClipboardFallback(texto) {
    const area = document.createElement("textarea");
    area.value = texto;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }
}

