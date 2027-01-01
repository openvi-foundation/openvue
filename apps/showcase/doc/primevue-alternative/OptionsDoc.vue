<template>
    <DocSectionText v-bind="$attrs">
        <p>PrimeVue 4 receives security fixes only. New PrimeVue development continues in version 5, which uses the commercial PrimeUI license.</p>
        <div class="doc-tablewrapper mb-6">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th><span class="sr-only">Criteria</span></th>
                        <th>PrimeVue 4</th>
                        <th>PrimeVue 5</th>
                        <th>OpenVue</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row">License</th>
                        <td>MIT</td>
                        <td>PrimeUI license</td>
                        <td>MIT</td>
                    </tr>
                    <tr>
                        <th scope="row">Cost</th>
                        <td>Free</td>
                        <td>Paid per developer, or free with a Community License</td>
                        <td>Free</td>
                    </tr>
                    <tr>
                        <th scope="row">License key</th>
                        <td>Not needed</td>
                        <td>Required</td>
                        <td>Not needed</td>
                    </tr>
                    <tr>
                        <th scope="row">Updates</th>
                        <td>Security fixes</td>
                        <td>Features and fixes</td>
                        <td>Features and fixes</td>
                    </tr>
                    <tr>
                        <th scope="row">Maintainer</th>
                        <td>PrimeTek</td>
                        <td>PrimeTek</td>
                        <td>OpenVi Foundation and contributors</td>
                    </tr>
                    <tr>
                        <th scope="row">Moving from 4.5.5</th>
                        <td>Nothing to do</td>
                        <td>Major version upgrade</td>
                        <td>Package rename</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>
            The PrimeVue 5 Community License covers organizations with less than $1 million in annual revenue, less than $3 million in outside funding, fewer than 5 developers and fewer than 10 employees. Individuals, students, non-profits and
            non-commercial open source projects also qualify. It has to be renewed every year. See the <a href="https://primeui.dev/licenses" target="_blank" rel="noopener noreferrer">PrimeUI licenses</a> for the full terms.
        </p>
        <p class="mb-0">
            Staying on PrimeVue 4 is reasonable for an application that is no longer being developed. PrimeVue 5 suits teams that want commercial support and can work with its license. OpenVue is meant for PrimeVue 4 applications that are still in
            development and need fixes under the MIT license.
        </p>
    </DocSectionText>
</template>
