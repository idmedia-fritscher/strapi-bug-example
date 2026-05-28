'use strict';

/**
 * Email template for review request notification
 * Sent to reviewers when a page is submitted for review
 * 
 * @param {Object} params - Template parameters
 * @param {string} params.pageTitle - Title of the page
 * @param {string} params.submitterName - Name of the user who submitted
 * @param {string} params.submitterEmail - Email of the submitter
 * @param {string} params.reviewerNotes - Optional notes from the submitter
 * @param {string} params.adminLink - Link to edit the page in admin panel
 * @returns {Object} Email object with subject and html properties
 */
const buildReviewRequestEmail = ({ pageTitle, submitterName, submitterEmail, reviewerNotes, adminLink }) => {
  const subject = `Neue Seite zur Prüfung: ${pageTitle}`;
  
  const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4a9ff5; color: white; padding: 20px; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .info-row { margin: 10px 0; }
          .label { font-weight: bold; }
          .notes { background-color: #fff; padding: 15px; border-left: 4px solid #4a9ff5; margin: 15px 0; }
          .button { display: inline-block; padding: 12px 24px; background-color: #4a9ff5; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .button:hover { background-color: #3a8fe5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Neue Seite zur Prüfung bereit</h2>
          </div>
          <div class="content">
            <p>Eine neue Seite wurde zur Prüfung eingereicht und wartet auf Ihre Freigabe.</p>
            
            <div class="info-row">
              <span class="label">Seite:</span> ${pageTitle}
            </div>
            
            <div class="info-row">
              <span class="label">Eingereicht von:</span> ${submitterName} (${submitterEmail})
            </div>
            
            ${reviewerNotes ? `
            <div class="notes">
              <div class="label">Anmerkungen vom Ersteller:</div>
              <p>${reviewerNotes}</p>
            </div>
            ` : ''}
            
            <a href="${adminLink}" class="button">Seite im Admin-Panel öffnen</a>
            
            <p style="margin-top: 20px; font-size: 12px; color: #666;">
              Diese E-Mail wurde automatisch generiert.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Email template for release granted notification
 * Sent to submitter when their page is approved and released
 * 
 * @param {Object} params - Template parameters
 * @param {string} params.pageTitle - Title of the page
 * @param {string} params.reviewerName - Name of the reviewer who approved
 * @param {string} params.adminLink - Link to view the page in admin panel
 * @returns {Object} Email object with subject and html properties
 */
const buildReleaseGrantedEmail = ({ pageTitle, reviewerName, adminLink }) => {
  const subject = `Seite freigegeben: ${pageTitle}`;
  
  const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #328048; color: white; padding: 20px; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .info-row { margin: 10px 0; }
          .label { font-weight: bold; }
          .button { display: inline-block; padding: 12px 24px; background-color: #328048; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .button:hover { background-color: #267038; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>✓ Seite wurde freigegeben</h2>
          </div>
          <div class="content">
            <p>Ihre Seite wurde geprüft und freigegeben.</p>
            
            <div class="info-row">
              <span class="label">Seite:</span> ${pageTitle}
            </div>
            
            <div class="info-row">
              <span class="label">Freigegeben von:</span> ${reviewerName}
            </div>
            
            <a href="${adminLink}" class="button">Seite im Admin-Panel öffnen</a>
            
            <p style="margin-top: 20px; font-size: 12px; color: #666;">
              Diese E-Mail wurde automatisch vom Workflow-System generiert.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Email template for release rejected notification
 * Sent to submitter when their page is rejected
 * 
 * @param {Object} params - Template parameters
 * @param {string} params.pageTitle - Title of the page
 * @param {string} params.reviewerName - Name of the reviewer who rejected
 * @param {string} params.reviewerNotes - Notes explaining the rejection
 * @param {string} params.adminLink - Link to edit the page in admin panel
 * @returns {Object} Email object with subject and html properties
 */
const buildReleaseRejectedEmail = ({ pageTitle, reviewerName, reviewerNotes, adminLink }) => {
  const subject = `Seite abgelehnt: ${pageTitle}`;
  
  const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #f0b400; color: white; padding: 20px; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .info-row { margin: 10px 0; }
          .label { font-weight: bold; }
          .notes { background-color: #fff; padding: 15px; border-left: 4px solid #f0b400; margin: 15px 0; }
          .button { display: inline-block; padding: 12px 24px; background-color: #f0b400; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .button:hover { background-color: #e0a400; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Seite wurde abgelehnt</h2>
          </div>
          <div class="content">
            <p>Ihre Seite wurde geprüft und zur Überarbeitung zurückgewiesen.</p>
            
            <div class="info-row">
              <span class="label">Seite:</span> ${pageTitle}
            </div>
            
            <div class="info-row">
              <span class="label">Abgelehnt von:</span> ${reviewerName}
            </div>
            
            ${reviewerNotes ? `
            <div class="notes">
              <div class="label">Anmerkungen vom Prüfer:</div>
              <p>${reviewerNotes}</p>
            </div>
            ` : ''}
            
            <a href="${adminLink}" class="button">Seite bearbeiten</a>
            
            <p style="margin-top: 20px; font-size: 12px; color: #666;">
              Diese E-Mail wurde automatisch vom Workflow-System generiert.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  return { subject, html };
};

module.exports = {
  buildReviewRequestEmail,
  buildReleaseGrantedEmail,
  buildReleaseRejectedEmail,
};
